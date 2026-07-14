import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { loadDB, saveDB } from "./src/lib/db";
import { generateSeating } from "./src/lib/allocationEngine";
import { DBState, Student, Room, Subject, Faculty, Exam, SeatAllocation, Department } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Load the persistent JSON database
const db = loadDB();

// --- AUTHENTICATION API ---
app.post("/api/auth/login", (req, res) => {
  const { username, password, role, identifier } = req.body;

  if (role === "ADMIN") {
    if (username === "admin" && password === "admin") {
      return res.json({
        user: { username: "admin", role: "ADMIN", name: "System Administrator" },
      });
    }
    return res.status(401).json({ error: "Invalid admin credentials" });
  }

  if (role === "STUDENT") {
    const student = db.students.find(
      (s) => s.hallTicketNumber.toLowerCase() === identifier?.trim().toLowerCase()
    );
    if (student) {
      return res.json({
        user: {
          username: student.hallTicketNumber,
          role: "STUDENT",
          name: student.name,
          hallTicketNumber: student.hallTicketNumber,
        },
      });
    }
    return res.status(404).json({ error: "Student Hall Ticket Number not found" });
  }

  if (role === "FACULTY") {
    const fac = db.faculty.find(
      (f) => f.id.toLowerCase() === identifier?.trim().toLowerCase()
    );
    if (fac) {
      return res.json({
        user: {
          username: fac.id,
          role: "FACULTY",
          name: fac.name,
          facultyId: fac.id,
        },
      });
    }
    return res.status(404).json({ error: "Faculty ID not found" });
  }

  return res.status(400).json({ error: "Invalid role specified" });
});

// --- DASHBOARD STATS API ---
app.get("/api/dashboard/stats", (req, res) => {
  const totalStudents = db.students.length;
  const totalRooms = db.rooms.length;
  const totalFaculty = db.faculty.length;
  const totalDepartments = db.departments.length;
  const today = new Date().toISOString().split("T")[0]; // e.g. "2026-07-13" or matching exam dates
  
  // Today's exams - fallback if no exact matches, we can use the nearest exam dates in the seed
  const todayExams = db.exams.filter(e => e.date === today || e.date === "2026-07-20");
  const upcomingExams = db.exams.filter(e => e.date >= today);
  const allocatedSeats = db.allocations.length;
  const availableRooms = db.rooms.filter(r => r.availability).length;

  res.json({
    totalStudents,
    totalRooms,
    totalFaculty,
    totalDepartments,
    allocatedSeats,
    availableRooms,
    todayExamsCount: todayExams.length,
    upcomingExamsCount: upcomingExams.length,
    todayExams,
  });
});

// --- DEPARTMENTS API ---
app.get("/api/departments", (req, res) => res.json(db.departments));
app.post("/api/departments", (req, res) => {
  const newDept: Department = req.body;
  if (db.departments.some(d => d.code === newDept.code)) {
    return res.status(400).json({ error: "Department code already exists" });
  }
  db.departments.push(newDept);
  saveDB(db);
  res.json(newDept);
});
app.delete("/api/departments/:code", (req, res) => {
  db.departments = db.departments.filter(d => d.code !== req.params.code);
  saveDB(db);
  res.json({ success: true });
});

// --- STUDENTS API ---
app.get("/api/students", (req, res) => res.json(db.students));
app.post("/api/students", (req, res) => {
  const student: Student = req.body;
  if (db.students.some(s => s.hallTicketNumber === student.hallTicketNumber)) {
    return res.status(400).json({ error: "Hall Ticket Number already exists" });
  }
  db.students.push(student);
  saveDB(db);
  res.json(student);
});
app.put("/api/students/:hallTicketNumber", (req, res) => {
  const idx = db.students.findIndex(s => s.hallTicketNumber === req.params.hallTicketNumber);
  if (idx !== -1) {
    db.students[idx] = { ...db.students[idx], ...req.body };
    saveDB(db);
    return res.json(db.students[idx]);
  }
  res.status(404).json({ error: "Student not found" });
});
app.delete("/api/students/:hallTicketNumber", (req, res) => {
  db.students = db.students.filter(s => s.hallTicketNumber !== req.params.hallTicketNumber);
  db.allocations = db.allocations.filter(a => a.studentHallTicket !== req.params.hallTicketNumber);
  saveDB(db);
  res.json({ success: true });
});
app.post("/api/students/import", (req, res) => {
  const importedStudents: Student[] = req.body;
  let addedCount = 0;
  importedStudents.forEach(student => {
    if (!db.students.some(s => s.hallTicketNumber === student.hallTicketNumber)) {
      db.students.push(student);
      addedCount++;
    }
  });
  saveDB(db);
  res.json({ success: true, count: addedCount });
});

// --- ROOMS API ---
app.get("/api/rooms", (req, res) => res.json(db.rooms));
app.post("/api/rooms", (req, res) => {
  const room: Room = req.body;
  if (db.rooms.some(r => r.roomNumber === room.roomNumber)) {
    return res.status(400).json({ error: "Room number already exists" });
  }
  db.rooms.push(room);
  saveDB(db);
  res.json(room);
});
app.put("/api/rooms/:roomNumber", (req, res) => {
  const idx = db.rooms.findIndex(r => r.roomNumber === req.params.roomNumber);
  if (idx !== -1) {
    db.rooms[idx] = { ...db.rooms[idx], ...req.body };
    saveDB(db);
    return res.json(db.rooms[idx]);
  }
  res.status(404).json({ error: "Room not found" });
});
app.delete("/api/rooms/:roomNumber", (req, res) => {
  db.rooms = db.rooms.filter(r => r.roomNumber !== req.params.roomNumber);
  db.allocations = db.allocations.filter(a => a.roomNumber !== req.params.roomNumber);
  saveDB(db);
  res.json({ success: true });
});

// --- SUBJECTS API ---
app.get("/api/subjects", (req, res) => res.json(db.subjects));
app.post("/api/subjects", (req, res) => {
  const sub: Subject = req.body;
  if (db.subjects.some(s => s.subjectCode === sub.subjectCode)) {
    return res.status(400).json({ error: "Subject code already exists" });
  }
  db.subjects.push(sub);
  saveDB(db);
  res.json(sub);
});
app.put("/api/subjects/:subjectCode", (req, res) => {
  const idx = db.subjects.findIndex(s => s.subjectCode === req.params.subjectCode);
  if (idx !== -1) {
    db.subjects[idx] = { ...db.subjects[idx], ...req.body };
    saveDB(db);
    return res.json(db.subjects[idx]);
  }
  res.status(404).json({ error: "Subject not found" });
});
app.delete("/api/subjects/:subjectCode", (req, res) => {
  db.subjects = db.subjects.filter(s => s.subjectCode !== req.params.subjectCode);
  saveDB(db);
  res.json({ success: true });
});

// --- FACULTY API ---
app.get("/api/faculty", (req, res) => res.json(db.faculty));
app.post("/api/faculty", (req, res) => {
  const fac: Faculty = req.body;
  if (db.faculty.some(f => f.id === fac.id)) {
    return res.status(400).json({ error: "Faculty ID already exists" });
  }
  db.faculty.push(fac);
  saveDB(db);
  res.json(fac);
});
app.put("/api/faculty/:id", (req, res) => {
  const idx = db.faculty.findIndex(f => f.id === req.params.id);
  if (idx !== -1) {
    db.faculty[idx] = { ...db.faculty[idx], ...req.body };
    saveDB(db);
    return res.json(db.faculty[idx]);
  }
  res.status(404).json({ error: "Faculty not found" });
});
app.delete("/api/faculty/:id", (req, res) => {
  db.faculty = db.faculty.filter(f => f.id !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// --- EXAMS API ---
app.get("/api/exams", (req, res) => res.json(db.exams));
app.post("/api/exams", (req, res) => {
  const exam: Exam = req.body;
  if (db.exams.some(e => e.id === exam.id)) {
    return res.status(400).json({ error: "Exam ID already exists" });
  }
  db.exams.push(exam);
  saveDB(db);
  res.json(exam);
});
app.put("/api/exams/:id", (req, res) => {
  const idx = db.exams.findIndex(e => e.id === req.params.id);
  if (idx !== -1) {
    db.exams[idx] = { ...db.exams[idx], ...req.body };
    saveDB(db);
    return res.json(db.exams[idx]);
  }
  res.status(404).json({ error: "Exam not found" });
});
app.delete("/api/exams/:id", (req, res) => {
  db.exams = db.exams.filter(e => e.id !== req.params.id);
  db.allocations = db.allocations.filter(a => a.examId !== req.params.id);
  saveDB(db);
  res.json({ success: true });
});

// --- SEAT ALLOCATION ENGINE API ---
app.get("/api/allocations", (req, res) => res.json(db.allocations));

app.post("/api/allocations/generate", (req, res) => {
  const { examId } = req.body;
  const exam = db.exams.find((e) => e.id === examId);
  if (!exam) {
    return res.status(404).json({ error: "Exam not found" });
  }

  // Clear previous allocations for this exam to ensure single source of truth
  db.allocations = db.allocations.filter((a) => a.examId !== examId);

  // Generate new seating arrangements dynamically
  const newAllocations = generateSeating(exam, db.students, db.rooms);

  // Merge back to DB state
  db.allocations.push(...newAllocations);
  saveDB(db);

  res.json({
    success: true,
    message: `Allocated ${newAllocations.length} students into available classrooms.`,
    allocations: newAllocations,
  });
});

app.post("/api/allocations/clear", (req, res) => {
  const { examId } = req.body;
  db.allocations = db.allocations.filter((a) => a.examId !== examId);
  saveDB(db);
  res.json({ success: true, message: "Cleared seating plan successfully." });
});

// Manual Seat Swap / Adjustment
app.put("/api/allocations/adjust", (req, res) => {
  const { examId, roomNumber, seatRow, seatCol, studentHallTicket } = req.body;

  // Validate student exists
  const student = db.students.find((s) => s.hallTicketNumber === studentHallTicket);
  if (!student) {
    return res.status(404).json({ error: "Student not found" });
  }

  // Find if this student is already in this exam seating plan
  const existingAllocationIdx = db.allocations.findIndex(
    (a) => a.examId === examId && a.studentHallTicket === studentHallTicket
  );

  // Find if target seat is already occupied
  const targetSeatAllocationIdx = db.allocations.findIndex(
    (a) =>
      a.examId === examId &&
      a.roomNumber === roomNumber &&
      a.seatRow === seatRow &&
      a.seatCol === seatCol
  );

  if (targetSeatAllocationIdx !== -1) {
    // SWAP: Target seat is occupied! Let's swap the two students' seats.
    const targetStudentHallTicket = db.allocations[targetSeatAllocationIdx].studentHallTicket;

    if (existingAllocationIdx !== -1) {
      // Both exist, so let's swap them
      const tempRow = db.allocations[existingAllocationIdx].seatRow;
      const tempCol = db.allocations[existingAllocationIdx].seatCol;
      const tempRoom = db.allocations[existingAllocationIdx].roomNumber;
      const tempSeatNo = db.allocations[existingAllocationIdx].seatNumber;

      // Update target seat allocation with current student
      db.allocations[targetSeatAllocationIdx].studentHallTicket = studentHallTicket;

      // Update existing seat allocation with target student
      db.allocations[existingAllocationIdx].studentHallTicket = targetStudentHallTicket;
    } else {
      // Target seat occupied, but current student was not allocated. Let's just replace target student.
      db.allocations[targetSeatAllocationIdx].studentHallTicket = studentHallTicket;
    }
  } else {
    // Target seat is VACANT!
    if (existingAllocationIdx !== -1) {
      // Move existing student to the vacant seat
      db.allocations[existingAllocationIdx].roomNumber = roomNumber;
      db.allocations[existingAllocationIdx].seatRow = seatRow;
      db.allocations[existingAllocationIdx].seatCol = seatCol;
      db.allocations[existingAllocationIdx].seatNumber = `Row ${seatRow + 1}, Col ${seatCol + 1}`;
    } else {
      // Create new allocation
      db.allocations.push({
        id: `AL-${examId}-${roomNumber}-${seatRow}-${seatCol}-manual`,
        examId,
        roomNumber,
        studentHallTicket,
        seatRow,
        seatCol,
        seatNumber: `Row ${seatRow + 1}, Col ${seatCol + 1}`,
      });
    }
  }

  saveDB(db);
  res.json({ success: true, allocations: db.allocations });
});

// --- GEMINI AI INTEGRATION ENGINE ---
app.post("/api/ai/optimize", async (req, res) => {
  try {
    const systemPrompt = `
      You are an elite academic Operations Research Optimizer and Exam Seating consultant.
      Analyze the current configuration of classrooms, students, and subjects to provide a professional, executive-ready diagnostic optimization report.
      Identify potential bottlenecks, room utilisation efficiency, section spacing recommendations, and potential malpractice vulnerabilities.
      Keep it brief but highly technical and professional. Format with Markdown.
    `;

    const userPrompt = `
      CURRENT ROOM RESOURCES:
      ${JSON.stringify(db.rooms)}

      CURRENT STUDENTS:
      ${JSON.stringify(db.students.map(s => ({ dept: s.department, yr: s.year, sec: s.section })))}

      CURRENT EXAMS SCHEDULE:
      ${JSON.stringify(db.exams)}

      Please output:
      1. **Resource Utilization Assessment**: Room capacity vs student volume.
      2. **Malpractice Minimization Audit**: Evaluation of interleaving sections/departments.
      3. **Strategic Recommendations**: Optimizing the overall seating arrangement, suggesting which departments should be taking exams concurrently to fully utilise bench configurations (e.g., interleaving CSE with EEE).
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
      },
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error("Gemini optimization endpoint failed:", error);
    res.status(500).json({ error: "Failed to generate AI seating optimization: " + error.message });
  }
});

// Vite Middleware & Static Server configuration
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
};

startServer();
