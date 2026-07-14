import React, { useState, useEffect } from "react";
import { Grid, Users, ClipboardList, ShieldAlert, Printer } from "lucide-react";
import { Faculty, Room, SeatAllocation, Exam, Student } from "../types";

interface FacultyPortalProps {
  user: {
    username: string;
    role: string;
    name: string;
    facultyId?: string;
  };
  onLogout: () => void;
}

export default function FacultyPortal({ user, onLogout }: FacultyPortalProps) {
  const [facultyDetails, setFacultyDetails] = useState<Faculty | null>(null);
  const [allocations, setAllocations] = useState<SeatAllocation[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedExamId, setSelectedExamId] = useState("");

  useEffect(() => {
    const fetchFacultyData = async () => {
      try {
        const facId = user.facultyId;
        if (!facId) return;

        const [resFaculty, resAllocations, resExams, resStudents, resRooms] = await Promise.all([
          fetch("/api/faculty").then((r) => r.json()),
          fetch("/api/allocations").then((r) => r.json()),
          fetch("/api/exams").then((r) => r.json()),
          fetch("/api/students").then((r) => r.json()),
          fetch("/api/rooms").then((r) => r.json()),
        ]);

        const currentFaculty = resFaculty.find(
          (f: Faculty) => f.id.toLowerCase() === facId.toLowerCase()
        );
        setFacultyDetails(currentFaculty || null);
        setAllocations(resAllocations);
        setExams(resExams);
        setStudents(resStudents);
        setRooms(resRooms);

        if (resExams.length > 0) {
          setSelectedExamId(resExams[0].id);
        }
      } catch (err) {
        console.error("Failed to load faculty portal data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFacultyData();
  }, [user]);

  const handlePrintRoomRoster = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-neutral-400">Loading faculty duty files...</p>
      </div>
    );
  }

  if (!facultyDetails) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-6 text-center space-y-6">
        <ShieldAlert className="w-16 h-16 text-red-500 animate-pulse" />
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Faculty Profile Not Found</h2>
          <p className="text-neutral-400 max-w-md">
            The faculty identifier could not be validated against the college staff database.
          </p>
        </div>
        <button
          onClick={onLogout}
          className="px-6 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-100 rounded-lg text-sm font-semibold border border-neutral-700"
        >
          Return to Login
        </button>
      </div>
    );
  }

  // Filter allocations for the faculty's assigned room and selected exam
  const roomDuty = facultyDetails.assignedRoom;
  const filteredAllocations = allocations.filter(
    (a) => a.examId === selectedExamId && a.roomNumber === roomDuty
  );

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans pb-12">
      {/* HEADER */}
      <header className="h-16 border-b border-neutral-800 bg-neutral-900/60 backdrop-blur-md px-6 md:px-12 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <ClipboardList className="w-4.5 h-4.5 text-emerald-400" />
          </div>
          <span className="font-semibold text-neutral-100">Faculty Invigilation Portal</span>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg text-xs font-semibold transition-all"
        >
          Sign Out
        </button>
      </header>

      {/* PORTAL BODY */}
      <main className="max-w-5xl mx-auto px-6 mt-8 space-y-8">
        {/* FACULTY PROFILE */}
        <div className="p-6 rounded-2xl bg-neutral-900/50 backdrop-blur-md border border-neutral-800/80 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-neutral-100">{facultyDetails.name}</h2>
            <p className="text-sm text-emerald-400 font-mono font-medium">Faculty ID: {facultyDetails.id} ({facultyDetails.department})</p>
            <div className="text-xs text-neutral-400 pt-1">
              Contact: {facultyDetails.email} • {facultyDetails.phone}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-neutral-950/60 border border-neutral-800 text-center md:text-right min-w-[200px]">
            <span className="text-[10px] uppercase text-neutral-500 font-bold tracking-wider">Assigned Duty Room</span>
            <div className="text-xl font-bold text-emerald-400 mt-1">
              {roomDuty ? `Room ${roomDuty}` : "No Active Duty"}
            </div>
          </div>
        </div>

        {/* INVIGILATION DUTY CONTROLLER */}
        {roomDuty ? (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-lg font-bold tracking-tight text-neutral-200">Room Invigilation Seating List</h3>
                <p className="text-sm text-neutral-400">View and print student seating charts for your assigned room.</p>
              </div>

              <div className="flex items-center space-x-4 w-full md:w-auto">
                <select
                  value={selectedExamId}
                  onChange={(e) => setSelectedExamId(e.target.value)}
                  className="px-4 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-neutral-200 focus:outline-none"
                >
                  {exams.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.id} - {e.subjectName}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handlePrintRoomRoster}
                  disabled={filteredAllocations.length === 0}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-bold rounded-lg text-sm transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Roster</span>
                </button>
              </div>
            </div>

            {/* SEATING ROSTER LIST */}
            {filteredAllocations.length === 0 ? (
              <div className="p-16 text-center rounded-2xl bg-neutral-900/30 border border-neutral-800">
                <Grid className="w-12 h-12 mx-auto text-neutral-600 mb-2" />
                <p className="text-neutral-400 text-sm">No student allocations found for this room/exam schedule.</p>
              </div>
            ) : (
              <div className="bg-neutral-900/40 rounded-xl border border-neutral-800 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-neutral-800 bg-neutral-900/80">
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Seat No</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Hall Ticket</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Student Name</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Department</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Section</th>
                      <th className="p-4 text-xs font-semibold text-neutral-400 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/50">
                    {filteredAllocations.map((alloc) => {
                      const student = students.find((s) => s.hallTicketNumber === alloc.studentHallTicket);
                      return (
                        <tr key={alloc.id} className="hover:bg-neutral-800/10">
                          <td className="p-4 font-mono font-bold text-emerald-400 text-sm">{alloc.seatNumber}</td>
                          <td className="p-4 font-mono text-sm">{alloc.studentHallTicket}</td>
                          <td className="p-4 text-sm font-medium text-neutral-200">{student?.name || "Unknown"}</td>
                          <td className="p-4 text-sm">{student?.department}</td>
                          <td className="p-4 text-sm font-mono">{student?.section}</td>
                          <td className="p-4 text-xs">
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                              Seated
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="p-16 text-center rounded-2xl bg-neutral-900/30 border border-neutral-800">
            <ShieldAlert className="w-12 h-12 mx-auto text-amber-500 mb-2 opacity-50" />
            <h3 className="text-md font-bold mb-1">No Active Duty Assigned</h3>
            <p className="text-neutral-400 text-xs max-w-md mx-auto">
              You are currently not scheduled for invigilation duties in any exam block. Contact the Administrator for scheduling details.
            </p>
          </div>
        )}

        {/* PRINTABLE PREVIEW (HIDDEN BY DEFAULT, VISIBLE IN PRINT) */}
        {roomDuty && filteredAllocations.length > 0 && (
          <div id="print-area" className="hidden print:block p-8 bg-white text-neutral-900 border rounded-2xl font-sans space-y-6">
            <div className="text-center border-b pb-4">
              <h2 className="text-xl font-bold uppercase text-emerald-800">E-Rooms Room Allocation Chart</h2>
              <p className="text-xs text-neutral-500 uppercase tracking-wider font-semibold">Faculty Invigilation Copy</p>
            </div>

            <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs border-b pb-4">
              <div><strong>Invigilator Name:</strong> {facultyDetails.name}</div>
              <div><strong>Assigned Classroom:</strong> Room {roomDuty}</div>
              <div><strong>Exam Session:</strong> {selectedExamId}</div>
              <div><strong>Date:</strong> {exams.find((e) => e.id === selectedExamId)?.date}</div>
            </div>

            <table className="w-full text-left text-xs border-collapse border mt-4">
              <thead>
                <tr className="bg-neutral-100 border-b">
                  <th className="p-2 border">Seat No</th>
                  <th className="p-2 border">Hall Ticket</th>
                  <th className="p-2 border">Student Name</th>
                  <th className="p-2 border">Department</th>
                  <th className="p-2 border">Section</th>
                  <th className="p-2 border text-center">Attendance Signature</th>
                </tr>
              </thead>
              <tbody>
                {filteredAllocations.map((alloc) => {
                  const student = students.find((s) => s.hallTicketNumber === alloc.studentHallTicket);
                  return (
                    <tr key={alloc.id} className="border-b">
                      <td className="p-2 border font-bold">{alloc.seatNumber}</td>
                      <td className="p-2 border font-mono">{alloc.studentHallTicket}</td>
                      <td className="p-2 border font-medium">{student?.name}</td>
                      <td className="p-2 border">{student?.department}</td>
                      <td className="p-2 border text-center">{student?.section}</td>
                      <td className="p-2 border w-40"></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <div className="pt-12 flex justify-between text-[10px] text-neutral-500">
              <div>Report Generated: {new Date().toLocaleString()}</div>
              <div className="border-t w-40 text-center pt-2">Invigilator Signature</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
