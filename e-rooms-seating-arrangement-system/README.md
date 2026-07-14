# E-Rooms - Smart Examination Seating Arrangement System

E-Rooms is an enterprise-grade, full-stack examination seating arrangement system. It completely automates classroom capacity planning, schedules examinations, distributes students intelligently using an anti-malpractice interleaving algorithm, and generates high-fidelity printable layouts.

---

## 🚀 Architectural Overview

The application is structured as a full-stack SPA utilizing **React (Frontend)**, **Express / Node.js (Backend)**, and a highly durable file-based **JSON Database** to maintain clean persistent data records.

```
       [ CLIENT / BROWSER ]
                 |
                 v
   +---------------------------+
   |       React App (Vite)    |  <-- Single Port 3000 Ingress
   | - Admin Portal            |
   | - Student Portal          |
   | - Faculty Portal          |
   +---------------------------+
                 |
        REST API / POST req
                 |
                 v
   +---------------------------+
   |   Express Backend Server  |  <-- server.ts
   | - REST API Endpoints      |
   | - Seating Engine          |  <-- src/lib/allocationEngine.ts
   | - Gemini Optimization     |  <-- gemini-3.5-flash
   +---------------------------+
                 |
       File I/O Reads/Writes
                 |
                 v
   +---------------------------+
   |    JSON Database (db.json)|  <-- src/data/db.json
   +---------------------------+
```

---

## 🛠️ File-by-File Breakdown

### 1. Backend Infrastructure (`/server.ts`)
The server acts as a unified controller and API proxy, binding exclusively to Port `3000`. It features:
*   **Vite Dev Middleware**: Integrates hot-rebuilding directly inside Node.js during development.
*   **Authentication Engine (`POST /api/auth/login`)**: Handles secure role redirections (Admin, Faculty, Student) and credentials matching.
*   **Robust CRUD Endpoints**: High-integrity routes managing Students, Classrooms, Subjects, Faculty, and Exam Schedules.
*   **AI Analytics Engine (`POST /api/ai/optimize`)**: Integrates the state-of-the-art **Gemini 3.5 Flash** model utilizing the official `@google/genai` SDK. It evaluates resource density, detects exam vulnerabilities, and outputs professional logistics diagnostics.

### 2. Intelligent Seating Engine (`/src/lib/allocationEngine.ts`)
The core scheduling module implements an advanced round-robin interleaving algorithm:
1.  **Student Grouping**: Splits students taking the exam into distinct buckets according to their department, section, and year.
2.  **Interleaving Stream**: Alternates students from different departments (e.g. alternating CSE and ECE) or sections so that consecutive seats are never allocated to students from the same class. This represents a robust, highly effective **anti-malpractice** structure.
3.  **Physical Grid Assignment**: Calculates the 4-column seating layout for each available classroom, mapping rows and columns cleanly and assigning precise seat numbers (e.g., `Row 1, Col 1`).

### 3. File Database Store (`/src/lib/db.ts` & `/src/data/seedData.ts`)
E-Rooms integrates a server-side JSON database to achieve state consistency without external database installations:
*   **Initialization & Seeding**: Automatically creates `src/data/db.json` on cold-start and pre-seeds it with realistic university departments, subjects, students, faculty, and active exams.
*   **Durable State Persistence**: Safely saves modifications (CRUD updates or seating layout changes) to the disk so they persist across container reloads and client refreshes.

### 4. Admin Management Dashboard (`/src/components/AdminPortal.tsx`)
A stunning dashboard featuring high-contrast Tailwind styling and glassmorphism:
*   **Sleek SVG Gauges**: High-fidelity, reactive charts assessing physical room fill-rates.
*   **Simulated CSV/Excel Upload**: Instantly parses bulk student records on copy-paste and validates data schema.
*   **Interactive Floor maps**: Displays the classroom grids. Admins can click vacant grid slots to seat unallocated students or clear/re-run seating engines.
*   **Official Reports Generator**: Renders detailed print-ready rosters styled specifically for clean A4 printing.

### 5. Personalized Student Slip Portal (`/src/components/StudentPortal.tsx`)
A dedicated portal optimized for mobile check-ins:
*   **Dynamic Schedules**: Displays dates, times, room numbers, and allocated seat coordinates.
*   **High-Contrast Vector QR Seating Slips**: Features an inline-generated vector SVG QR code, allowing students to print highly professional, clean paper slips instantly.

### 6. Faculty Invigilation Portal (`/src/components/FacultyPortal.tsx`)
A specialized view designed for teaching staff:
*   **Duty Rosters**: Highlights assigned duty classrooms.
*   **Room Attendance Sheets**: Displays the complete seated student roster for their room, complete with custom print stylesheets for physical sign-offs.

---

## 🗄️ Database Schemas (JSON Mapping)

Below are the mapped entity attributes stored persistently inside `db.json`:

### `Student`
```json
{
  "hallTicketNumber": "23CS001",
  "name": "Abhishek Reddy",
  "department": "CSE",
  "year": 3,
  "semester": 5,
  "section": "A",
  "email": "abhishek.reddy@student.edu",
  "phone": "9911223344"
}
```

### `Room`
```json
{
  "roomNumber": "R101",
  "building": "Main Block",
  "floor": 1,
  "capacity": 30,
  "numberOfBenches": 15,
  "availability": true
}
```

### `Subject`
```json
{
  "subjectCode": "CS301",
  "subjectName": "Design and Analysis of Algorithms",
  "department": "CSE",
  "semester": 5,
  "credits": 4
}
```

### `Faculty`
```json
{
  "id": "FAC001",
  "name": "Dr. Ramesh Kumar",
  "department": "CSE",
  "email": "ramesh.kumar@erooms.edu",
  "phone": "9876543210",
  "assignedRoom": "R101"
}
```

### `Exam`
```json
{
  "id": "EXM001",
  "subjectCode": "CS301",
  "subjectName": "Design and Analysis of Algorithms",
  "date": "2026-07-20",
  "time": "09:30 AM",
  "duration": 180,
  "eligibleDepartments": ["CSE"]
}
```

### `SeatAllocation`
```json
{
  "id": "AL-EXM001-R101-0-0-0",
  "examId": "EXM001",
  "roomNumber": "R101",
  "studentHallTicket": "23CS001",
  "seatRow": 0,
  "seatCol": 0,
  "seatNumber": "Row 1, Col 1"
}
```

---

## ⚙️ Installation & Development Setup

### Prerequisite
*   **Node.js v18+**

### Steps
1.  Clone the repository and navigate into the workspace.
2.  Install initial dependencies:
    ```bash
    npm install
    ```
3.  Ensure the environment file `.env` has your `GEMINI_API_KEY` configured.
4.  Run the application in development mode (which initiates the Node/Express server and hooks Vite):
    ```bash
    npm run dev
    ```
5.  Access the application at `http://localhost:3000`.

---

## 🔮 Future Roadmap
1.  **Attendance Biometrics**: Integration with face-recognition checkpoints.
2.  **Dynamic NavMaps**: In-app step-by-step navigation helping students find their assigned room on large campus blocks.
3.  **Dynamic Load Balancing**: Multi-exam interleaved rooms allowing multiple unrelated courses to share a single room efficiently.
