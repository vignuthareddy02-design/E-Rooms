import { Department, Student, Faculty, Room, Subject, Exam, SeatAllocation } from "../types";

export const initialDepartments: Department[] = [
  { code: "CSE", name: "Computer Science and Engineering" },
  { code: "ECE", name: "Electronics and Communication Engineering" },
  { code: "EEE", name: "Electrical and Electronics Engineering" },
  { code: "MECH", name: "Mechanical Engineering" },
  { code: "CIVIL", name: "Civil Engineering" }
];

export const initialRooms: Room[] = [
  { roomNumber: "R101", building: "Main Block", floor: 1, capacity: 30, numberOfBenches: 15, availability: true },
  { roomNumber: "R102", building: "Main Block", floor: 1, capacity: 30, numberOfBenches: 15, availability: true },
  { roomNumber: "R201", building: "Science & Tech Block", floor: 2, capacity: 40, numberOfBenches: 20, availability: true },
  { roomNumber: "R202", building: "Science & Tech Block", floor: 2, capacity: 40, numberOfBenches: 20, availability: true },
  { roomNumber: "R301", building: "ECE & EEE Block", floor: 3, capacity: 24, numberOfBenches: 12, availability: true },
  { roomNumber: "R302", building: "ECE & EEE Block", floor: 3, capacity: 24, numberOfBenches: 12, availability: false } // Maintenance
];

export const initialFaculty: Faculty[] = [
  { id: "FAC001", name: "Dr. Ramesh Kumar", department: "CSE", email: "ramesh.kumar@erooms.edu", phone: "9876543210", assignedRoom: "R101" },
  { id: "FAC002", name: "Prof. Srilatha Devi", department: "CSE", email: "srilatha.devi@erooms.edu", phone: "9876543211", assignedRoom: "R102" },
  { id: "FAC003", name: "Dr. Amit Sharma", department: "ECE", email: "amit.sharma@erooms.edu", phone: "9876543212", assignedRoom: "R201" },
  { id: "FAC004", name: "Dr. G. Anitha", department: "EEE", email: "anitha.g@erooms.edu", phone: "9876543213", assignedRoom: "R202" },
  { id: "FAC005", name: "Prof. Vikram Malhotra", department: "MECH", email: "vikram.m@erooms.edu", phone: "9876543214" }
];

export const initialSubjects: Subject[] = [
  // CSE
  { subjectCode: "CS301", subjectName: "Design and Analysis of Algorithms", department: "CSE", semester: 5, credits: 4 },
  { subjectCode: "CS302", subjectName: "Database Management Systems", department: "CSE", semester: 5, credits: 4 },
  { subjectCode: "CS101", subjectName: "Programming in C", department: "CSE", semester: 1, credits: 3 },
  // ECE
  { subjectCode: "EC301", subjectName: "Digital Signal Processing", department: "ECE", semester: 5, credits: 4 },
  { subjectCode: "EC302", subjectName: "Microprocessors & Microcontrollers", department: "ECE", semester: 5, credits: 3 },
  // EEE
  { subjectCode: "EE301", subjectName: "Power Systems-I", department: "EEE", semester: 5, credits: 4 }
];

export const initialExams: Exam[] = [
  {
    id: "EXM001",
    subjectCode: "CS301",
    subjectName: "Design and Analysis of Algorithms",
    date: "2026-07-20",
    time: "09:30 AM",
    duration: 180,
    eligibleDepartments: ["CSE"]
  },
  {
    id: "EXM002",
    subjectCode: "EC301",
    subjectName: "Digital Signal Processing",
    date: "2026-07-20",
    time: "09:30 AM",
    duration: 180,
    eligibleDepartments: ["ECE"]
  },
  {
    id: "EXM003",
    subjectCode: "CS302",
    subjectName: "Database Management Systems",
    date: "2026-07-21",
    time: "02:00 PM",
    duration: 180,
    eligibleDepartments: ["CSE"]
  },
  {
    id: "EXM004",
    subjectCode: "EE301",
    subjectName: "Power Systems-I",
    date: "2026-07-22",
    time: "09:30 AM",
    duration: 180,
    eligibleDepartments: ["EEE"]
  }
];

// Let's generate ~30 realistic students
export const initialStudents: Student[] = [
  // CSE Year 3 Section A
  { hallTicketNumber: "23CS001", name: "Abhishek Reddy", department: "CSE", year: 3, semester: 5, section: "A", email: "abhishek.reddy@student.edu", phone: "9911223344" },
  { hallTicketNumber: "23CS002", name: "Bhavana Rao", department: "CSE", year: 3, semester: 5, section: "A", email: "bhavana.rao@student.edu", phone: "9911223345" },
  { hallTicketNumber: "23CS003", name: "Chaitanya Krishna", department: "CSE", year: 3, semester: 5, section: "A", email: "chaitanya.k@student.edu", phone: "9911223346" },
  { hallTicketNumber: "23CS004", name: "Divya Teja", department: "CSE", year: 3, semester: 5, section: "A", email: "divya.t@student.edu", phone: "9911223347" },
  { hallTicketNumber: "23CS005", name: "Eshwar Prasad", department: "CSE", year: 3, semester: 5, section: "A", email: "eshwar.p@student.edu", phone: "9911223348" },
  { hallTicketNumber: "23CS006", name: "Farhana Begum", department: "CSE", year: 3, semester: 5, section: "B", email: "farhana.b@student.edu", phone: "9911223349" },
  { hallTicketNumber: "23CS007", name: "Gautam Gambhir", department: "CSE", year: 3, semester: 5, section: "B", email: "gautam.g@student.edu", phone: "9911223350" },
  { hallTicketNumber: "23CS008", name: "Harini Priya", department: "CSE", year: 3, semester: 5, section: "B", email: "harini.p@student.edu", phone: "9911223351" },
  { hallTicketNumber: "23CS009", name: "Irfan Khan", department: "CSE", year: 3, semester: 5, section: "B", email: "irfan.k@student.edu", phone: "9911223352" },
  { hallTicketNumber: "23CS010", name: "Jahnavi Nair", department: "CSE", year: 3, semester: 5, section: "B", email: "jahnavi.n@student.edu", phone: "9911223353" },

  // ECE Year 3 Section A
  { hallTicketNumber: "23EC001", name: "Karthik Raja", department: "ECE", year: 3, semester: 5, section: "A", email: "karthik.r@student.edu", phone: "9922334455" },
  { hallTicketNumber: "23EC002", name: "Leela Sharon", department: "ECE", year: 3, semester: 5, section: "A", email: "leela.s@student.edu", phone: "9922334456" },
  { hallTicketNumber: "23EC003", name: "Manoj Kumar", department: "ECE", year: 3, semester: 5, section: "A", email: "manoj.k@student.edu", phone: "9922334457" },
  { hallTicketNumber: "23EC004", name: "Nandini Reddy", department: "ECE", year: 3, semester: 5, section: "A", email: "nandini.r@student.edu", phone: "9922334458" },
  { hallTicketNumber: "23EC005", name: "Omkar Joshi", department: "ECE", year: 3, semester: 5, section: "A", email: "omkar.j@student.edu", phone: "9922334459" },
  { hallTicketNumber: "23EC006", name: "Pooja Hegde", department: "ECE", year: 3, semester: 5, section: "B", email: "pooja.h@student.edu", phone: "9922334460" },
  { hallTicketNumber: "23EC007", name: "Rahul Dravid", department: "ECE", year: 3, semester: 5, section: "B", email: "rahul.d@student.edu", phone: "9922334461" },
  { hallTicketNumber: "23EC008", name: "Srinivas Rao", department: "ECE", year: 3, semester: 5, section: "B", email: "srinivas.r@student.edu", phone: "9922334462" },
  { hallTicketNumber: "23EC009", name: "Tanmay Bhat", department: "ECE", year: 3, semester: 5, section: "B", email: "tanmay.b@student.edu", phone: "9922334463" },
  { hallTicketNumber: "23EC010", name: "Uma Maheshwari", department: "ECE", year: 3, semester: 5, section: "B", email: "uma.m@student.edu", phone: "9922334464" },

  // EEE Year 3 Section A
  { hallTicketNumber: "23EE001", name: "Vijay Kumar", department: "EEE", year: 3, semester: 5, section: "A", email: "vijay.k@student.edu", phone: "9933445566" },
  { hallTicketNumber: "23EE002", name: "Wasim Akram", department: "EEE", year: 3, semester: 5, section: "A", email: "wasim.a@student.edu", phone: "9933445567" },
  { hallTicketNumber: "23EE003", name: "Yashasvi Jaiswal", department: "EEE", year: 3, semester: 5, section: "A", email: "yashasvi.j@student.edu", phone: "9933445568" },
  { hallTicketNumber: "23EE004", name: "Zain Khan", department: "EEE", year: 3, semester: 5, section: "A", email: "zain.k@student.edu", phone: "9933445569" },
  { hallTicketNumber: "23EE005", name: "Ananya Panday", department: "EEE", year: 3, semester: 5, section: "A", email: "ananya.p@student.edu", phone: "9933445570" },

  // Extra students for search/import testing
  { hallTicketNumber: "24CS021", name: "Hrithik Roshan", department: "CSE", year: 2, semester: 3, section: "A", email: "hrithik.r@student.edu", phone: "9848022338" },
  { hallTicketNumber: "24EC032", name: "Katrina Kaif", department: "ECE", year: 2, semester: 3, section: "A", email: "katrina.k@student.edu", phone: "9848022339" }
];

// Seed initial allocations for CS301 and EC301 exams to make it look active!
export const initialAllocations: SeatAllocation[] = [
  // CS301 Exam in Room R101 (Alternate seats to show intelligent allocation)
  { id: "AL001", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS001", seatRow: 0, seatCol: 0, seatNumber: "Row 1, Col 1" },
  { id: "AL002", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS002", seatRow: 0, seatCol: 2, seatNumber: "Row 1, Col 3" },
  { id: "AL003", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS003", seatRow: 1, seatCol: 0, seatNumber: "Row 2, Col 1" },
  { id: "AL004", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS004", seatRow: 1, seatCol: 2, seatNumber: "Row 2, Col 3" },
  { id: "AL005", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS005", seatRow: 2, seatCol: 0, seatNumber: "Row 3, Col 1" },
  { id: "AL006", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS006", seatRow: 2, seatCol: 2, seatNumber: "Row 3, Col 3" },
  { id: "AL007", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS007", seatRow: 3, seatCol: 0, seatNumber: "Row 4, Col 1" },
  { id: "AL008", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS008", seatRow: 3, seatCol: 2, seatNumber: "Row 4, Col 3" },
  { id: "AL009", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS009", seatRow: 4, seatCol: 0, seatNumber: "Row 5, Col 1" },
  { id: "AL010", examId: "EXM001", roomNumber: "R101", studentHallTicket: "23CS010", seatRow: 4, seatCol: 2, seatNumber: "Row 5, Col 3" },

  // EC301 Exam in Room R201
  { id: "AL011", examId: "EXM002", roomNumber: "R201", studentHallTicket: "23EC001", seatRow: 0, seatCol: 0, seatNumber: "Row 1, Col 1" },
  { id: "AL012", examId: "EXM002", roomNumber: "R201", studentHallTicket: "23EC002", seatRow: 0, seatCol: 1, seatNumber: "Row 1, Col 2" },
  { id: "AL013", examId: "EXM002", roomNumber: "R201", studentHallTicket: "23EC003", seatRow: 0, seatCol: 2, seatNumber: "Row 1, Col 3" },
  { id: "AL014", examId: "EXM002", roomNumber: "R201", studentHallTicket: "23EC004", seatRow: 0, seatCol: 3, seatNumber: "Row 1, Col 4" },
  { id: "AL015", examId: "EXM002", roomNumber: "R201", studentHallTicket: "23EC005", seatRow: 1, seatCol: 0, seatNumber: "Row 2, Col 1" }
];
