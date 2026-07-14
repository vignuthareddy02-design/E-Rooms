import React, { useState, useEffect } from "react";
import {
  Users,
  Grid,
  BookOpen,
  Calendar,
  Layers,
  Sparkles,
  Search,
  Download,
  Trash2,
  Edit2,
  Plus,
  Settings as SettingsIcon,
  RefreshCw,
  Sliders,
  CheckCircle,
  FileText,
  AlertCircle,
  TrendingUp,
  UserCheck
} from "lucide-react";
import { Student, Room, Subject, Faculty, Exam, SeatAllocation, Department } from "../types";

interface AdminPortalProps {
  onLogout: () => void;
}

export default function AdminPortal({ onLogout }: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // Entities state
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [allocations, setAllocations] = useState<SeatAllocation[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Search/Filters
  const [studentSearch, setStudentSearch] = useState("");
  const [roomSearch, setRoomSearch] = useState("");
  const [examSearch, setExamSearch] = useState("");

  // Modals / Form states
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentForm, setStudentForm] = useState<Partial<Student>>({
    hallTicketNumber: "",
    name: "",
    department: "CSE",
    year: 3,
    semester: 5,
    section: "A",
    email: "",
    phone: "",
  });

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomForm, setRoomForm] = useState<Partial<Room>>({
    roomNumber: "",
    building: "Main Block",
    floor: 1,
    capacity: 30,
    numberOfBenches: 15,
    availability: true,
  });

  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [subjectForm, setSubjectForm] = useState<Partial<Subject>>({
    subjectCode: "",
    subjectName: "",
    department: "CSE",
    semester: 5,
    credits: 4,
  });

  const [showFacultyModal, setShowFacultyModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [facultyForm, setFacultyForm] = useState<Partial<Faculty>>({
    id: "",
    name: "",
    department: "CSE",
    email: "",
    phone: "",
  });

  const [showExamModal, setShowExamModal] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [examForm, setExamForm] = useState<Partial<Exam>>({
    id: "",
    subjectCode: "",
    subjectName: "",
    date: "",
    time: "09:30 AM",
    duration: 180,
    eligibleDepartments: ["CSE"],
  });

  const [showDeptModal, setShowDeptModal] = useState(false);
  const [deptForm, setDeptForm] = useState<Partial<Department>>({ code: "", name: "" });

  // Seating Engine Selection
  const [selectedExamId, setSelectedExamId] = useState("");
  const [selectedRoomNo, setSelectedRoomNo] = useState("");
  const [seatingMatrix, setSeatingMatrix] = useState<any[][]>([]);
  const [vacantStudents, setVacantStudents] = useState<Student[]>([]);
  const [allocationStatus, setAllocationStatus] = useState<string | null>(null);
  const [activeAllocationRoom, setActiveAllocationRoom] = useState<string>("");

  // AI Optimization
  const [aiReport, setAiReport] = useState<string>("");
  const [generatingAi, setGeneratingAi] = useState(false);

  // CSV Import
  const [csvText, setCsvText] = useState("");
  const [importStatus, setImportStatus] = useState<string | null>(null);

  // Fetch all entities
  const fetchAll = async () => {
    setLoading(true);
    try {
      const [
        resStats,
        resStudents,
        resRooms,
        resSubjects,
        resFaculty,
        resExams,
        resAllocations,
        resDepts,
      ] = await Promise.all([
        fetch("/api/dashboard/stats").then((r) => r.json()),
        fetch("/api/students").then((r) => r.json()),
        fetch("/api/rooms").then((r) => r.json()),
        fetch("/api/subjects").then((r) => r.json()),
        fetch("/api/faculty").then((r) => r.json()),
        fetch("/api/exams").then((r) => r.json()),
        fetch("/api/allocations").then((r) => r.json()),
        fetch("/api/departments").then((r) => r.json()),
      ]);

      setStats(resStats);
      setStudents(resStudents);
      setRooms(resRooms);
      setSubjects(resSubjects);
      setFaculty(resFaculty);
      setExams(resExams);
      setAllocations(resAllocations);
      setDepartments(resDepts);

      if (resExams.length > 0 && !selectedExamId) {
        setSelectedExamId(resExams[0].id);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Update room grid visualization when exam or room changes
  useEffect(() => {
    if (!selectedExamId || !selectedRoomNo) {
      setSeatingMatrix([]);
      return;
    }

    const room = rooms.find((r) => r.roomNumber === selectedRoomNo);
    if (!room) {
      setSeatingMatrix([]);
      return;
    }

    const examAllocations = allocations.filter(
      (a) => a.examId === selectedExamId && a.roomNumber === selectedRoomNo
    );

    const numCols = 4;
    const numRows = Math.ceil(room.capacity / numCols);

    const grid = Array(numRows)
      .fill(null)
      .map(() => Array(numCols).fill(null));

    examAllocations.forEach((alloc) => {
      const r = alloc.seatRow;
      const c = alloc.seatCol;
      if (r < numRows && c < numCols) {
        const student = students.find((s) => s.hallTicketNumber === alloc.studentHallTicket);
        grid[r][c] = {
          student,
          hallTicket: alloc.studentHallTicket,
          allocId: alloc.id,
        };
      }
    });

    setSeatingMatrix(grid);

    // Find students eligible for this exam who are NOT seated anywhere
    const exam = exams.find((e) => e.id === selectedExamId);
    if (exam) {
      const eligible = students.filter((s) => exam.eligibleDepartments.includes(s.department));
      const seatedTickets = allocations
        .filter((a) => a.examId === selectedExamId)
        .map((a) => a.studentHallTicket);
      const unseated = eligible.filter((s) => !seatedTickets.includes(s.hallTicketNumber));
      setVacantStudents(unseated);
    }
  }, [selectedExamId, selectedRoomNo, allocations, rooms, students, exams]);

  // Handle trigger allocation
  const handleGenerateAllocation = async () => {
    if (!selectedExamId) return;
    setLoading(true);
    setAllocationStatus("Generating seating layout...");
    try {
      const res = await fetch("/api/allocations/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId: selectedExamId }),
      });
      const data = await res.json();
      if (res.ok) {
        setAllocationStatus(`Success: ${data.message}`);
        // Reload allocations and stats
        await fetchAll();
        // Select first available room for this exam allocation to view
        const examAllocations = data.allocations || [];
        if (examAllocations.length > 0) {
          setSelectedRoomNo(examAllocations[0].roomNumber);
        }
      } else {
        setAllocationStatus(`Error: ${data.error}`);
      }
    } catch (err: any) {
      setAllocationStatus(`Failed to generate allocation: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAllocation = async () => {
    if (!selectedExamId) return;
    if (!confirm("Are you sure you want to clear all seats for this exam?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/allocations/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ examId: selectedExamId }),
      });
      if (res.ok) {
        setAllocationStatus("Cleared seating arrangements successfully.");
        await fetchAll();
        setSeatingMatrix([]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Manual swap helper
  const handleAssignSeat = async (row: number, col: number, ticketNum: string) => {
    if (!selectedExamId || !selectedRoomNo || !ticketNum) return;
    try {
      const res = await fetch("/api/allocations/adjust", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          examId: selectedExamId,
          roomNumber: selectedRoomNo,
          seatRow: row,
          seatCol: col,
          studentHallTicket: ticketNum,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAllocations(data.allocations);
      }
    } catch (err) {
      console.error("Adjustment failed", err);
    }
  };

  // Student CRUD operations
  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingStudent;
    const url = isEdit ? `/api/students/${studentForm.hallTicketNumber}` : "/api/students";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(studentForm),
      });
      if (res.ok) {
        setShowStudentModal(false);
        setEditingStudent(null);
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteStudent = async (hallTicket: string) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    try {
      const res = await fetch(`/api/students/${hallTicket}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Room CRUD
  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingRoom;
    const url = isEdit ? `/api/rooms/${roomForm.roomNumber}` : "/api/rooms";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roomForm),
      });
      if (res.ok) {
        setShowRoomModal(false);
        setEditingRoom(null);
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRoom = async (roomNumber: string) => {
    if (!confirm("Are you sure you want to delete this classroom?")) return;
    try {
      const res = await fetch(`/api/rooms/${roomNumber}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Subject CRUD
  const handleSaveSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingSubject;
    const url = isEdit ? `/api/subjects/${subjectForm.subjectCode}` : "/api/subjects";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subjectForm),
      });
      if (res.ok) {
        setShowSubjectModal(false);
        setEditingSubject(null);
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (code: string) => {
    if (!confirm("Are you sure you want to delete this subject?")) return;
    try {
      const res = await fetch(`/api/subjects/${code}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Faculty CRUD
  const handleSaveFaculty = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingFaculty;
    const url = isEdit ? `/api/faculty/${facultyForm.id}` : "/api/faculty";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(facultyForm),
      });
      if (res.ok) {
        setShowFacultyModal(false);
        setEditingFaculty(null);
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFaculty = async (id: string) => {
    if (!confirm("Are you sure you want to delete this faculty member?")) return;
    try {
      const res = await fetch(`/api/faculty/${id}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Exam CRUD
  const handleSaveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEdit = !!editingExam;
    const url = isEdit ? `/api/exams/${examForm.id}` : "/api/exams";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(examForm),
      });
      if (res.ok) {
        setShowExamModal(false);
        setEditingExam(null);
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm("Are you sure you want to delete this exam schedule?")) return;
    try {
      const res = await fetch(`/api/exams/${id}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Department CRUD
  const handleSaveDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deptForm),
      });
      if (res.ok) {
        setShowDeptModal(false);
        setDeptForm({ code: "", name: "" });
        await fetchAll();
      } else {
        const err = await res.json();
        alert(err.error || "Operation failed");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDept = async (code: string) => {
    if (!confirm("Are you sure you want to delete this department?")) return;
    try {
      const res = await fetch(`/api/departments/${code}`, { method: "DELETE" });
      if (res.ok) await fetchAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger Gemini AI Seating Optimization Analysis
  const handleAiOptimize = async () => {
    setGeneratingAi(true);
    setAiReport("");
    try {
      const res = await fetch("/api/ai/optimize", {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        setAiReport(data.analysis);
      } else {
        setAiReport(`Failed to generate AI seating optimization: ${data.error}`);
      }
    } catch (err: any) {
      setAiReport(`Error invoking Gemini API: ${err.message}`);
    } finally {
      setGeneratingAi(false);
    }
  };

  // Excel Excel Import Simulation
  const handleExcelImport = async () => {
    if (!csvText.trim()) return;
    try {
      const lines = csvText.trim().split("\n");
      const parsed: Student[] = [];
      lines.forEach((line) => {
        const parts = line.split(",").map((p) => p.trim());
        if (parts.length >= 8) {
          parsed.push({
            hallTicketNumber: parts[0],
            name: parts[1],
            department: parts[2],
            year: parseInt(parts[3]) || 3,
            semester: parseInt(parts[4]) || 5,
            section: parts[5],
            email: parts[6],
            phone: parts[7],
          });
        }
      });

      if (parsed.length === 0) {
        setImportStatus("Error: Format must be HallTicket,Name,Dept,Year,Sem,Section,Email,Phone");
        return;
      }

      const res = await fetch("/api/students/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });
      const data = await res.json();
      if (res.ok) {
        setImportStatus(`Success: Simulated Excel Import added ${data.count} new students.`);
        setCsvText("");
        await fetchAll();
      }
    } catch (err) {
      setImportStatus("Import failed");
    }
  };

  // Helper filter lists
  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.hallTicketNumber.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.department.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredRooms = rooms.filter(
    (r) =>
      r.roomNumber.toLowerCase().includes(roomSearch.toLowerCase()) ||
      r.building.toLowerCase().includes(roomSearch.toLowerCase())
  );

  const filteredExams = exams.filter(
    (e) =>
      e.subjectName.toLowerCase().includes(examSearch.toLowerCase()) ||
      e.subjectCode.toLowerCase().includes(examSearch.toLowerCase())
  );

  // Print layout triggers
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div className="flex h-screen bg-neutral-950 text-neutral-100 overflow-hidden font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-neutral-900 border-r border-neutral-800 flex flex-col justify-between">
        <div>
          <div className="p-6 border-b border-neutral-800 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-500 flex items-center justify-center">
              <Layers className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">E-Rooms</h1>
              <p className="text-xs text-emerald-400 font-medium">Smart Allocation</p>
            </div>
          </div>

          <nav className="p-4 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
            {[
              { id: "dashboard", label: "Dashboard", icon: Users },
              { id: "departments", label: "Departments", icon: Layers },
              { id: "students", label: "Students", icon: Users },
              { id: "rooms", label: "Rooms", icon: Grid },
              { id: "subjects", label: "Subjects", icon: BookOpen },
              { id: "faculty", label: "Faculty", icon: UserCheck },
              { id: "exams", label: "Exams Schedule", icon: Calendar },
              { id: "seating", label: "Seating Allocation", icon: Sliders },
              { id: "ai-optimizer", label: "AI Optimizer", icon: Sparkles },
              { id: "reports", label: "Reports & Print", icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-500"
                      : "text-neutral-400 hover:bg-neutral-800/50 hover:text-neutral-200"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-neutral-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-700/80 text-neutral-300 rounded-lg text-sm font-medium transition-all"
          >
            Logout Admin
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-hidden bg-radial from-neutral-900 to-neutral-950">
        <header className="h-16 border-b border-neutral-800 px-8 flex items-center justify-between bg-neutral-900/40 backdrop-blur-md">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20 uppercase tracking-wider">
              Admin Session
            </span>
            <span className="text-neutral-500">|</span>
            <span className="text-sm text-neutral-400">Main Block Campus</span>
          </div>
          <button
            onClick={fetchAll}
            className="p-2 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800/60 rounded-lg transition-all"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {/* DASHBOARD TAB */}
          {activeTab === "dashboard" && stats && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">System Overview</h2>
                <p className="text-neutral-400 text-sm">Real-time status of university exam facilities.</p>
              </div>

              {/* STATS GRID */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "Total Registered Students", value: stats.totalStudents, icon: Users, color: "text-blue-400" },
                  { label: "Active Classrooms", value: stats.totalRooms, icon: Grid, color: "text-purple-400" },
                  { label: "Available Staff (Faculty)", value: stats.totalFaculty, icon: UserCheck, color: "text-emerald-400" },
                  { label: "Assigned Exam Seats", value: stats.allocatedSeats, icon: Sliders, color: "text-amber-400" },
                ].map((s, idx) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={idx}
                      className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80 flex items-center justify-between"
                    >
                      <div className="space-y-1">
                        <p className="text-xs text-neutral-400 font-medium">{s.label}</p>
                        <p className="text-2xl font-semibold">{s.value}</p>
                      </div>
                      <div className={`p-3 rounded-lg bg-neutral-800/40 border border-neutral-700/50 ${s.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* DYNAMIC GRAPHS / GRID */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* ROOM UTILISATION */}
                <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80">
                  <h3 className="text-md font-semibold mb-4 flex items-center space-x-2">
                    <Grid className="w-4 h-4 text-emerald-400" />
                    <span>Seating Fill Rate Assessment</span>
                  </h3>
                  {/* Custom SVG Circular Gauge */}
                  <div className="flex flex-col items-center justify-center py-6">
                    <div className="relative w-36 h-36">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          className="stroke-neutral-800 fill-none"
                          strokeWidth="8"
                        />
                        <circle
                          cx="72"
                          cy="72"
                          r="60"
                          className="stroke-emerald-500 fill-none transition-all duration-500"
                          strokeWidth="8"
                          strokeDasharray={2 * Math.PI * 60}
                          strokeDashoffset={
                            2 * Math.PI * 60 * (1 - (stats.allocatedSeats / (stats.totalRooms * 30 || 1)))
                          }
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold">
                          {Math.round((stats.allocatedSeats / (stats.totalRooms * 30 || 1)) * 100)}%
                        </span>
                        <span className="text-xs text-neutral-400">Capacity Filled</span>
                      </div>
                    </div>
                    <div className="mt-6 text-center text-sm text-neutral-400 max-w-sm">
                      Currently allocating <span className="text-emerald-400 font-bold">{stats.allocatedSeats}</span> seats across <span className="text-emerald-400 font-bold">{stats.totalRooms}</span> configured rooms.
                    </div>
                  </div>
                </div>

                {/* CURRENT EXAMS TODAY */}
                <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80 flex flex-col justify-between">
                  <div>
                    <h3 className="text-md font-semibold mb-4 flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-purple-400" />
                      <span>Today's Active Examinations</span>
                    </h3>
                    <div className="space-y-4">
                      {stats.todayExams.length === 0 ? (
                        <div className="text-center py-8 text-neutral-500">
                          <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          <p className="text-sm">No exam sessions scheduled for today.</p>
                        </div>
                      ) : (
                        stats.todayExams.map((e: any) => (
                          <div
                            key={e.id}
                            className="p-4 rounded-lg bg-neutral-800/30 border border-neutral-800 flex justify-between items-center"
                          >
                            <div>
                              <p className="font-semibold text-sm">{e.subjectName}</p>
                              <div className="flex space-x-3 text-xs text-neutral-400 mt-1">
                                <span>Code: {e.subjectCode}</span>
                                <span>•</span>
                                <span>Time: {e.time}</span>
                              </div>
                            </div>
                            <span className="text-xs px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 font-medium">
                              Active
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab("seating")}
                    className="mt-6 w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 font-medium rounded-lg text-sm transition-all"
                  >
                    Manage Live Allocations
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* DEPARTMENTS TAB */}
          {activeTab === "departments" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Department Management</h2>
                  <p className="text-neutral-400 text-sm">Configure colleges and divisions.</p>
                </div>
                <button
                  onClick={() => setShowDeptModal(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Department</span>
                </button>
              </div>

              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Code</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Department Name</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {departments.map((dept) => (
                      <tr key={dept.code} className="hover:bg-neutral-800/20">
                        <td className="p-4 font-mono text-emerald-400 text-sm">{dept.code}</td>
                        <td className="p-4 text-sm">{dept.name}</td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => handleDeleteDept(dept.code)}
                            className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}
          {activeTab === "students" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Student Management</h2>
                  <p className="text-neutral-400 text-sm">Create, edit, search, and import students.</p>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => {
                      setEditingStudent(null);
                      setStudentForm({
                        hallTicketNumber: "",
                        name: "",
                        department: "CSE",
                        year: 3,
                        semester: 5,
                        section: "A",
                        email: "",
                        phone: "",
                      });
                      setShowStudentModal(true);
                    }}
                    className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Student</span>
                  </button>
                </div>
              </div>

              {/* SEARCH & BULK LOAD */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-neutral-900/30 p-6 rounded-xl border border-neutral-800">
                <div className="space-y-2">
                  <label className="text-xs text-neutral-400 uppercase tracking-wider font-semibold">Search Student Directory</label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                    <input
                      type="text"
                      placeholder="Name, Hall Ticket, Dept..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-emerald-500 text-neutral-100"
                    />
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-2">
                  <label className="text-xs text-neutral-400 uppercase tracking-wider font-semibold flex items-center justify-between">
                    <span>Simulated Excel CSV Import</span>
                    <span className="text-neutral-500 font-normal">Format: Ticket,Name,Dept,Year,Sem,Sec,Email,Phone</span>
                  </label>
                  <div className="flex space-x-3">
                    <input
                      type="text"
                      placeholder="e.g. 23CS015,Rahul Roy,CSE,3,5,A,rahul@edu.in,9848123"
                      value={csvText}
                      onChange={(e) => setCsvText(e.target.value)}
                      className="flex-1 px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-emerald-500 text-neutral-100 font-mono text-xs"
                    />
                    <button
                      onClick={handleExcelImport}
                      className="flex items-center space-x-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 rounded-lg text-sm font-medium transition-all"
                    >
                      <Download className="w-4 h-4" />
                      <span>Import</span>
                    </button>
                  </div>
                  {importStatus && (
                    <p className="text-xs text-emerald-400 mt-1 font-mono">{importStatus}</p>
                  )}
                </div>
              </div>

              {/* STUDENTS TABLE */}
              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Hall Ticket</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Student Name</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Department</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Class (Yr/Sem)</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Section</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Contact</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {filteredStudents.map((s) => (
                      <tr key={s.hallTicketNumber} className="hover:bg-neutral-800/20">
                        <td className="p-4 font-mono text-emerald-400 text-sm">{s.hallTicketNumber}</td>
                        <td className="p-4 text-sm font-medium">{s.name}</td>
                        <td className="p-4 text-sm">{s.department}</td>
                        <td className="p-4 text-sm">Year {s.year}, Sem {s.semester}</td>
                        <td className="p-4 text-sm font-mono">{s.section}</td>
                        <td className="p-4 text-xs text-neutral-400">
                          <div>{s.email}</div>
                          <div>{s.phone}</div>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingStudent(s);
                              setStudentForm(s);
                              setShowStudentModal(true);
                            }}
                            className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(s.hallTicketNumber)}
                            className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ROOMS TAB */}
          {activeTab === "rooms" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Classroom Management</h2>
                  <p className="text-neutral-400 text-sm">Add and configure physical test rooms.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingRoom(null);
                    setRoomForm({
                      roomNumber: "",
                      building: "Main Block",
                      floor: 1,
                      capacity: 30,
                      numberOfBenches: 15,
                      availability: true,
                    });
                    setShowRoomModal(true);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Classroom</span>
                </button>
              </div>

              <div className="max-w-md">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-3 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Search rooms..."
                    value={roomSearch}
                    onChange={(e) => setRoomSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-emerald-500 text-neutral-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRooms.map((room) => (
                  <div
                    key={room.roomNumber}
                    className={`p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border transition-all duration-300 ${
                      room.availability
                        ? "border-neutral-800 hover:border-emerald-500/30"
                        : "border-red-950/40 hover:border-red-500/20"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-neutral-100">{room.roomNumber}</h3>
                        <p className="text-xs text-neutral-400">{room.building}, Floor {room.floor}</p>
                      </div>
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded border ${
                          room.availability
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}
                      >
                        {room.availability ? "Available" : "Maintenance"}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-center py-3 bg-neutral-950/40 rounded-lg border border-neutral-800/60 mb-4">
                      <div>
                        <div className="text-xs text-neutral-400">Capacity</div>
                        <div className="text-lg font-bold text-emerald-400">{room.capacity}</div>
                      </div>
                      <div>
                        <div className="text-xs text-neutral-400">Benches</div>
                        <div className="text-lg font-bold text-purple-400">{room.numberOfBenches}</div>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-2">
                      <button
                        onClick={() => {
                          setEditingRoom(room);
                          setRoomForm(room);
                          setShowRoomModal(true);
                        }}
                        className="p-2 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room.roomNumber)}
                        className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBJECTS TAB */}
          {activeTab === "subjects" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Subject Catalog</h2>
                  <p className="text-neutral-400 text-sm">Add and assign subject structures.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingSubject(null);
                    setSubjectForm({
                      subjectCode: "",
                      subjectName: "",
                      department: "CSE",
                      semester: 5,
                      credits: 4,
                    });
                    setShowSubjectModal(true);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Subject</span>
                </button>
              </div>

              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Code</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Subject Name</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Department</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Semester</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Credits</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {subjects.map((sub) => (
                      <tr key={sub.subjectCode} className="hover:bg-neutral-800/20">
                        <td className="p-4 font-mono text-emerald-400 text-sm">{sub.subjectCode}</td>
                        <td className="p-4 text-sm font-medium">{sub.subjectName}</td>
                        <td className="p-4 text-sm">{sub.department}</td>
                        <td className="p-4 text-sm">Sem {sub.semester}</td>
                        <td className="p-4 text-sm font-mono">{sub.credits}</td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingSubject(sub);
                              setSubjectForm(sub);
                              setShowSubjectModal(true);
                            }}
                            className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSubject(sub.subjectCode)}
                            className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* FACULTY TAB */}
          {activeTab === "faculty" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Faculty Roster</h2>
                  <p className="text-neutral-400 text-sm">Manage teaching staff & room duties.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingFaculty(null);
                    setFacultyForm({
                      id: "",
                      name: "",
                      department: "CSE",
                      email: "",
                      phone: "",
                    });
                    setShowFacultyModal(true);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Faculty</span>
                </button>
              </div>

              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">ID</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Faculty Name</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Department</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Contact</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Invigilation Duty</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {faculty.map((fac) => (
                      <tr key={fac.id} className="hover:bg-neutral-800/20">
                        <td className="p-4 font-mono text-emerald-400 text-sm">{fac.id}</td>
                        <td className="p-4 text-sm font-medium">{fac.name}</td>
                        <td className="p-4 text-sm">{fac.department}</td>
                        <td className="p-4 text-xs text-neutral-400">
                          <div>{fac.email}</div>
                          <div>{fac.phone}</div>
                        </td>
                        <td className="p-4 text-sm">
                          {fac.assignedRoom ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {fac.assignedRoom}
                            </span>
                          ) : (
                            <span className="text-neutral-500">Unassigned</span>
                          )}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingFaculty(fac);
                              setFacultyForm(fac);
                              setShowFacultyModal(true);
                            }}
                            className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteFaculty(fac.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* EXAMS TAB */}
          {activeTab === "exams" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Exam Schedules</h2>
                  <p className="text-neutral-400 text-sm">Schedule examination sessions.</p>
                </div>
                <button
                  onClick={() => {
                    setEditingExam(null);
                    setExamForm({
                      id: "",
                      subjectCode: "",
                      subjectName: "",
                      date: "",
                      time: "09:30 AM",
                      duration: 180,
                      eligibleDepartments: ["CSE"],
                    });
                    setShowExamModal(true);
                  }}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded-lg text-sm font-medium transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Exam Schedule</span>
                </button>
              </div>

              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Exam ID</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Subject</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Date & Time</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Duration</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Divisions</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {exams.map((exam) => (
                      <tr key={exam.id} className="hover:bg-neutral-800/20">
                        <td className="p-4 font-mono text-emerald-400 text-sm">{exam.id}</td>
                        <td className="p-4 text-sm font-medium">
                          <div>{exam.subjectName}</div>
                          <div className="text-xs text-neutral-400">{exam.subjectCode}</div>
                        </td>
                        <td className="p-4 text-sm">
                          <div>{exam.date}</div>
                          <div className="text-xs text-neutral-400">{exam.time}</div>
                        </td>
                        <td className="p-4 text-sm">{exam.duration} mins</td>
                        <td className="p-4">
                          <div className="flex flex-wrap gap-1">
                            {exam.eligibleDepartments.map((dept) => (
                              <span
                                key={dept}
                                className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 font-mono text-neutral-300"
                              >
                                {dept}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => {
                              setEditingExam(exam);
                              setExamForm(exam);
                              setShowExamModal(true);
                            }}
                            className="p-1.5 text-neutral-400 hover:text-emerald-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteExam(exam.id)}
                            className="p-1.5 text-neutral-400 hover:text-red-400 hover:bg-neutral-800 rounded transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SEATING ALLOCATION ENGINE TAB */}
          {activeTab === "seating" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold">Interactive Seat Allocation</h2>
                <p className="text-neutral-400 text-sm">
                  Run the interleaving seating algorithm or adjust seating maps manually.
                </p>
              </div>

              {/* ENGINE CONTROL CONTROLLER */}
              <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="text-xs text-neutral-400 uppercase font-semibold">1. Select Target Exam</label>
                  <select
                    value={selectedExamId}
                    onChange={(e) => {
                      setSelectedExamId(e.target.value);
                      setSelectedRoomNo("");
                    }}
                    className="mt-2 w-full px-4 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">-- Choose Exam Session --</option>
                    {exams.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.id} - {e.subjectName} ({e.date})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end space-x-3">
                  <button
                    onClick={handleGenerateAllocation}
                    disabled={!selectedExamId || loading}
                    className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-semibold rounded-lg text-sm transition-all"
                  >
                    Generate Layout
                  </button>
                  <button
                    onClick={handleClearAllocation}
                    disabled={!selectedExamId || loading}
                    className="flex-1 py-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 font-semibold rounded-lg text-sm transition-all"
                  >
                    Clear Map
                  </button>
                </div>

                <div className="flex items-center">
                  {allocationStatus && (
                    <div className="p-3 rounded-lg bg-neutral-850 border border-neutral-800 flex items-start space-x-2 w-full">
                      <CheckCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                      <p className="text-xs text-neutral-300 font-mono leading-tight">{allocationStatus}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* VISUAL LAYOUT INTERFACE */}
              {selectedExamId && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* SEATING ROOM SELECTOR & MANUAL CONTROLS */}
                  <div className="space-y-6">
                    <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80">
                      <h3 className="text-md font-semibold mb-4 flex items-center space-x-2">
                        <Grid className="w-4 h-4 text-emerald-400" />
                        <span>2. Classrooms Grid</span>
                      </h3>
                      <div className="space-y-2">
                        {rooms
                          .filter((r) => r.availability)
                          .map((r) => {
                            const count = allocations.filter(
                              (a) => a.examId === selectedExamId && a.roomNumber === r.roomNumber
                            ).length;
                            return (
                              <button
                                key={r.roomNumber}
                                onClick={() => setSelectedRoomNo(r.roomNumber)}
                                className={`w-full flex justify-between items-center px-4 py-3 rounded-lg border text-sm transition-all ${
                                  selectedRoomNo === r.roomNumber
                                    ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 font-semibold"
                                    : "bg-neutral-950/40 border-neutral-800 text-neutral-300 hover:bg-neutral-800/40"
                                }`}
                              >
                                <span>Classroom {r.roomNumber}</span>
                                <span className="text-xs font-mono px-2 py-0.5 rounded bg-neutral-800 text-neutral-400 border border-neutral-700">
                                  {count} / {r.capacity} Seats
                                </span>
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    {/* UNSEATED STUDENTS - DRAG OR CLICK TO FILL */}
                    <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80">
                      <h3 className="text-md font-semibold mb-4 flex items-center space-x-2">
                        <Users className="w-4 h-4 text-purple-400" />
                        <span>Unseated Students ({vacantStudents.length})</span>
                      </h3>
                      <p className="text-xs text-neutral-400 mb-3 leading-tight">
                        Admins can click a vacant seat in the layout grid to instantly seat one of these students.
                      </p>
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                        {vacantStudents.length === 0 ? (
                          <p className="text-center py-6 text-xs text-neutral-500">All eligible students are seated.</p>
                        ) : (
                          vacantStudents.map((s) => (
                            <div
                              key={s.hallTicketNumber}
                              className="p-2.5 rounded bg-neutral-950/80 border border-neutral-800 flex justify-between items-center text-xs"
                            >
                              <div>
                                <span className="font-semibold text-neutral-200">{s.name}</span>
                                <div className="text-[10px] text-neutral-400 font-mono mt-0.5">
                                  {s.hallTicketNumber} ({s.department})
                                </div>
                              </div>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono border border-neutral-750">
                                Section {s.section}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ROOM LAYOUT MAP */}
                  <div className="lg:col-span-2 p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-md font-semibold flex items-center space-x-2">
                        <Sliders className="w-4 h-4 text-emerald-400" />
                        <span>Interactive Seating Chart: {selectedRoomNo || "Select Room"}</span>
                      </h3>
                      <span className="text-[10px] px-2.5 py-1 rounded bg-neutral-950/80 border border-neutral-800 font-mono text-emerald-400 font-medium">
                        FRONT OF CLASSROOM (BOARD)
                      </span>
                    </div>

                    {!selectedRoomNo ? (
                      <div className="text-center py-20 text-neutral-500">
                        <Grid className="w-12 h-12 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Please select a classroom from the left side panel.</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="grid gap-4">
                          {seatingMatrix.map((row, rIdx) => (
                            <div key={rIdx} className="flex justify-center space-x-4">
                              {row.map((cell, cIdx) => (
                                <div key={cIdx} className="w-32">
                                  {cell ? (
                                    <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-center relative group hover:border-emerald-500/50 transition-all">
                                      <div className="text-[9px] font-mono text-neutral-500 mb-1">
                                        R{rIdx + 1}-C{cIdx + 1}
                                      </div>
                                      <div className="text-xs font-bold truncate text-neutral-100">
                                        {cell.student?.name || "Unknown"}
                                      </div>
                                      <div className="text-[9px] font-mono text-emerald-400 mt-0.5">
                                        {cell.hallTicket}
                                      </div>
                                      <div className="text-[8px] mt-1 text-purple-400 font-mono">
                                        Dept: {cell.student?.department} • Sec: {cell.student?.section}
                                      </div>

                                      {/* Quick Unseat Controls */}
                                      <button
                                        onClick={async () => {
                                          if (confirm(`Remove ${cell.student?.name} from this seat?`)) {
                                            try {
                                              await fetch(`/api/allocations/${cell.allocId}`, { method: "DELETE" });
                                              await fetchAll();
                                            } catch (e) {
                                              console.error(e);
                                            }
                                          }
                                        }}
                                        className="absolute -top-1.5 -right-1.5 bg-red-500 text-neutral-950 rounded-full w-4 h-4 text-[9px] font-bold opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity shadow-lg"
                                        title="Unseat Student"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="p-3 rounded-lg border border-dashed border-neutral-800 text-center hover:border-purple-500/50 transition-all bg-neutral-900/30">
                                      <div className="text-[9px] font-mono text-neutral-600 mb-1">
                                        R{rIdx + 1}-C{cIdx + 1}
                                      </div>
                                      <select
                                        onChange={(e) => {
                                          if (e.target.value) {
                                            handleAssignSeat(rIdx, cIdx, e.target.value);
                                            e.target.value = "";
                                          }
                                        }}
                                        className="w-full text-[10px] bg-neutral-950 border border-neutral-800 rounded px-1 text-neutral-400 focus:outline-none focus:border-purple-500 cursor-pointer"
                                      >
                                        <option value="">Vacant</option>
                                        {vacantStudents.map((vs) => (
                                          <option key={vs.hallTicketNumber} value={vs.hallTicketNumber}>
                                            {vs.name} ({vs.hallTicketNumber})
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI OPTIMIZATION TAB */}
          {activeTab === "ai-optimizer" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold flex items-center space-x-3">
                  <Sparkles className="w-6 h-6 text-emerald-400" />
                  <span>AI Seating Optimisation Engine (Gemini)</span>
                </h2>
                <p className="text-neutral-400 text-sm">
                  Leverages Gemini AI to assess resource boundaries, detect malpractice risks, and optimize seating.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="text-md font-semibold text-neutral-200">Generate Academic Optimization Diagnostics</h3>
                    <p className="text-xs text-neutral-400">Analyzes active class rosters, exams, and rooms.</p>
                  </div>
                  <button
                    onClick={handleAiOptimize}
                    disabled={generatingAi}
                    className="flex items-center space-x-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-semibold rounded-lg text-sm transition-all"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{generatingAi ? "Optimizing Layout..." : "Run AI Diagnostics"}</span>
                  </button>
                </div>

                {generatingAi ? (
                  <div className="text-center py-16 space-y-4">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-sm text-neutral-400 font-medium">Gemini 3.5 Flash is analyzing room capacities and scheduling constraints...</p>
                  </div>
                ) : aiReport ? (
                  <div className="p-6 rounded-lg bg-neutral-950/80 border border-neutral-800 text-sm text-neutral-300 leading-relaxed font-sans overflow-x-auto whitespace-pre-line prose prose-invert">
                    {aiReport}
                  </div>
                ) : (
                  <div className="text-center py-16 text-neutral-500">
                    <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-30 text-emerald-400" />
                    <p className="text-sm">No analysis loaded. Click 'Run AI Diagnostics' to evaluate arrangement rules.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* REPORTS & PRINT TAB */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Printable Seating Reports</h2>
                  <p className="text-neutral-400 text-sm">Download or print official exam rosters.</p>
                </div>
                <button
                  onClick={triggerPrint}
                  className="flex items-center space-x-2 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-950 rounded-lg text-sm font-semibold transition-all shadow"
                >
                  <Download className="w-4 h-4" />
                  <span>Print Seating Chart</span>
                </button>
              </div>

              <div className="bg-neutral-900/40 p-6 rounded-xl border border-neutral-800 space-y-6">
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label className="text-xs text-neutral-400 font-semibold uppercase">Filter by Exam Session</label>
                    <select
                      value={selectedExamId}
                      onChange={(e) => setSelectedExamId(e.target.value)}
                      className="mt-2 w-full px-4 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">-- Choose Exam --</option>
                      {exams.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.id} - {e.subjectName} ({e.date})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* OFFICIAL SEATING REPORT (PRINT-READY PREVIEW) */}
                {selectedExamId ? (
                  <div id="print-area" className="p-8 bg-white text-neutral-900 rounded-xl border border-neutral-200 font-sans shadow-lg space-y-6 print:p-0 print:border-none">
                    <div className="text-center border-b pb-6 space-y-1">
                      <h3 className="text-xl font-bold tracking-tight uppercase text-emerald-800">E-Rooms Smart Seating Report</h3>
                      <p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Official University Examination Division</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs py-2 border-b">
                      <div>
                        <strong>Exam Session:</strong> {selectedExamId}
                      </div>
                      <div>
                        <strong>Date Scheduled:</strong> {exams.find((e) => e.id === selectedExamId)?.date}
                      </div>
                      <div>
                        <strong>Subject Name:</strong> {exams.find((e) => e.id === selectedExamId)?.subjectName}
                      </div>
                      <div>
                        <strong>Subject Code:</strong> {exams.find((e) => e.id === selectedExamId)?.subjectCode}
                      </div>
                    </div>

                    {/* Report Table */}
                    <table className="w-full text-left text-xs border-collapse border mt-4">
                      <thead>
                        <tr className="bg-neutral-100 border-b">
                          <th className="p-2 border">Room No</th>
                          <th className="p-2 border">Seat Number</th>
                          <th className="p-2 border">Hall Ticket</th>
                          <th className="p-2 border">Student Name</th>
                          <th className="p-2 border">Department</th>
                          <th className="p-2 border">Section</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allocations
                          .filter((a) => a.examId === selectedExamId)
                          .map((alloc) => {
                            const student = students.find((s) => s.hallTicketNumber === alloc.studentHallTicket);
                            return (
                              <tr key={alloc.id} className="border-b">
                                <td className="p-2 border font-bold">{alloc.roomNumber}</td>
                                <td className="p-2 border font-mono">{alloc.seatNumber}</td>
                                <td className="p-2 border font-mono">{alloc.studentHallTicket}</td>
                                <td className="p-2 border font-medium">{student?.name}</td>
                                <td className="p-2 border">{student?.department}</td>
                                <td className="p-2 border text-center">{student?.section}</td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>

                    <div className="pt-12 flex justify-between text-xs text-neutral-500">
                      <div>Report Generated: {new Date().toLocaleString()}</div>
                      <div className="border-t w-48 text-center pt-2">Examination Controller</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 text-neutral-500 bg-neutral-950/20 rounded-xl border border-neutral-800">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Please select an examination session to view the print roster.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* MODALS */}
      {/* 1. STUDENT MODAL */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">{editingStudent ? "Edit Student Details" : "Add New Student"}</h3>
            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="text-xs text-neutral-400">Hall Ticket Number</label>
                <input
                  type="text"
                  required
                  disabled={!!editingStudent}
                  value={studentForm.hallTicketNumber}
                  onChange={(e) => setStudentForm({ ...studentForm, hallTicketNumber: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Student Name</label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Department</label>
                  <select
                    value={studentForm.department}
                    onChange={(e) => setStudentForm({ ...studentForm, department: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none"
                  >
                    {departments.map((d) => (
                      <option key={d.code} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-neutral-400">Year</label>
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={studentForm.year}
                    onChange={(e) => setStudentForm({ ...studentForm, year: parseInt(e.target.value) || 3 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Semester</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={studentForm.semester}
                    onChange={(e) => setStudentForm({ ...studentForm, semester: parseInt(e.target.value) || 5 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Section</label>
                  <input
                    type="text"
                    value={studentForm.section}
                    onChange={(e) => setStudentForm({ ...studentForm, section: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Email Address</label>
                  <input
                    type="email"
                    value={studentForm.email}
                    onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Phone Contact</label>
                  <input
                    type="text"
                    value={studentForm.phone}
                    onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowStudentModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. ROOM MODAL */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">{editingRoom ? "Edit Classroom" : "Add Classroom"}</h3>
            <form onSubmit={handleSaveRoom} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Room Number</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingRoom}
                    value={roomForm.roomNumber}
                    onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Building Block</label>
                  <input
                    type="text"
                    required
                    value={roomForm.building}
                    onChange={(e) => setRoomForm({ ...roomForm, building: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-neutral-400">Floor</label>
                  <input
                    type="number"
                    value={roomForm.floor}
                    onChange={(e) => setRoomForm({ ...roomForm, floor: parseInt(e.target.value) || 0 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Capacity</label>
                  <input
                    type="number"
                    required
                    value={roomForm.capacity}
                    onChange={(e) => setRoomForm({ ...roomForm, capacity: parseInt(e.target.value) || 30 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Benches</label>
                  <input
                    type="number"
                    value={roomForm.numberOfBenches}
                    onChange={(e) => setRoomForm({ ...roomForm, numberOfBenches: parseInt(e.target.value) || 15 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="availability"
                  checked={roomForm.availability}
                  onChange={(e) => setRoomForm({ ...roomForm, availability: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-500 bg-neutral-950 border-neutral-800 focus:ring-emerald-500"
                />
                <label htmlFor="availability" className="text-xs text-neutral-300">Room is actively available for allocations</label>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowRoomModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Classroom
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. SUBJECT MODAL */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">{editingSubject ? "Edit Subject" : "Add Subject"}</h3>
            <form onSubmit={handleSaveSubject} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Subject Code</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingSubject}
                    value={subjectForm.subjectCode}
                    onChange={(e) => setSubjectForm({ ...subjectForm, subjectCode: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Subject Name</label>
                  <input
                    type="text"
                    required
                    value={subjectForm.subjectName}
                    onChange={(e) => setSubjectForm({ ...subjectForm, subjectName: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-neutral-400">Department</label>
                  <select
                    value={subjectForm.department}
                    onChange={(e) => setSubjectForm({ ...subjectForm, department: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  >
                    {departments.map((d) => (
                      <option key={d.code} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Semester</label>
                  <input
                    type="number"
                    required
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: parseInt(e.target.value) || 5 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Credits</label>
                  <input
                    type="number"
                    required
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: parseInt(e.target.value) || 4 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowSubjectModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. FACULTY MODAL */}
      {showFacultyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">{editingFaculty ? "Edit Faculty" : "Add Faculty"}</h3>
            <form onSubmit={handleSaveFaculty} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Faculty ID</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingFaculty}
                    value={facultyForm.id}
                    onChange={(e) => setFacultyForm({ ...facultyForm, id: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Faculty Name</label>
                  <input
                    type="text"
                    required
                    value={facultyForm.name}
                    onChange={(e) => setFacultyForm({ ...facultyForm, name: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Department</label>
                  <select
                    value={facultyForm.department}
                    onChange={(e) => setFacultyForm({ ...facultyForm, department: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  >
                    {departments.map((d) => (
                      <option key={d.code} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Invigilation Room Duty</label>
                  <select
                    value={facultyForm.assignedRoom || ""}
                    onChange={(e) => setFacultyForm({ ...facultyForm, assignedRoom: e.target.value || undefined })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  >
                    <option value="">Unassigned</option>
                    {rooms.map((r) => (
                      <option key={r.roomNumber} value={r.roomNumber}>{r.roomNumber}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Email</label>
                  <input
                    type="email"
                    value={facultyForm.email}
                    onChange={(e) => setFacultyForm({ ...facultyForm, email: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Phone</label>
                  <input
                    type="text"
                    value={facultyForm.phone}
                    onChange={(e) => setFacultyForm({ ...facultyForm, phone: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowFacultyModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. EXAM MODAL */}
      {showExamModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">{editingExam ? "Edit Exam Schedule" : "Add Exam Schedule"}</h3>
            <form onSubmit={handleSaveExam} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Exam Code / ID</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingExam}
                    value={examForm.id}
                    onChange={(e) => setExamForm({ ...examForm, id: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Select Subject</label>
                  <select
                    required
                    value={examForm.subjectCode}
                    onChange={(e) => {
                      const selectedSub = subjects.find((s) => s.subjectCode === e.target.value);
                      setExamForm({
                        ...examForm,
                        subjectCode: e.target.value,
                        subjectName: selectedSub ? selectedSub.subjectName : "",
                      });
                    }}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  >
                    <option value="">-- Select Subject --</option>
                    {subjects.map((s) => (
                      <option key={s.subjectCode} value={s.subjectCode}>
                        {s.subjectCode} - {s.subjectName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Date Scheduled</label>
                  <input
                    type="date"
                    required
                    value={examForm.date}
                    onChange={(e) => setExamForm({ ...examForm, date: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Time Scheduled</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 09:30 AM"
                    value={examForm.time}
                    onChange={(e) => setExamForm({ ...examForm, time: e.target.value })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-neutral-400">Duration (Minutes)</label>
                  <input
                    type="number"
                    required
                    value={examForm.duration}
                    onChange={(e) => setExamForm({ ...examForm, duration: parseInt(e.target.value) || 180 })}
                    className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-neutral-400">Eligible Divisions</label>
                  <div className="mt-2 space-y-1">
                    {departments.map((d) => (
                      <label key={d.code} className="flex items-center space-x-2 text-xs">
                        <input
                          type="checkbox"
                          checked={examForm.eligibleDepartments?.includes(d.code)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...(examForm.eligibleDepartments || []), d.code]
                              : (examForm.eligibleDepartments || []).filter((code) => code !== d.code);
                            setExamForm({ ...examForm, eligibleDepartments: updated });
                          }}
                          className="rounded text-emerald-500 bg-neutral-950 border-neutral-800"
                        />
                        <span>{d.code}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowExamModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. DEPARTMENT MODAL */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-xl bg-neutral-900 border border-neutral-800 p-6 space-y-6">
            <h3 className="text-lg font-bold">Add Department</h3>
            <form onSubmit={handleSaveDept} className="space-y-4">
              <div>
                <label className="text-xs text-neutral-400">Department Code (Uppercase)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MECH"
                  value={deptForm.code}
                  onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
                  className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-400">Department Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mechanical Engineering"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  className="mt-1 w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setShowDeptModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-neutral-950 rounded text-sm font-semibold"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
