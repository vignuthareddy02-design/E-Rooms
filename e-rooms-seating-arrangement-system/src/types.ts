/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Department {
  code: string;
  name: string;
}

export interface Student {
  hallTicketNumber: string;
  name: string;
  department: string; // e.g. "CSE"
  year: number; // 1, 2, 3, 4
  semester: number; // 1, 2
  section: string; // "A", "B", "C"
  email: string;
  phone: string;
}

export interface Faculty {
  id: string;
  name: string;
  department: string;
  email: string;
  phone: string;
  assignedRoom?: string; // Optional room assignment
}

export interface Room {
  roomNumber: string;
  building: string;
  floor: number;
  capacity: number;
  numberOfBenches: number;
  availability: boolean;
}

export interface Subject {
  subjectCode: string;
  subjectName: string;
  department: string;
  semester: number;
  credits: number;
}

export interface Exam {
  id: string;
  subjectCode: string;
  subjectName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM AM/PM
  duration: number; // in minutes
  eligibleDepartments: string[]; // e.g. ["CSE", "ECE"]
}

export interface SeatAllocation {
  id: string;
  examId: string;
  roomNumber: string;
  studentHallTicket: string;
  seatRow: number; // 0-based
  seatCol: number; // 0-based
  seatNumber: string; // e.g. "R1-C2" or "A1"
}

export interface User {
  username: string;
  role: 'ADMIN' | 'FACULTY' | 'STUDENT';
  name: string;
  hallTicketNumber?: string; // For students
  facultyId?: string; // For faculty
}

export interface DBState {
  departments: Department[];
  students: Student[];
  faculty: Faculty[];
  rooms: Room[];
  subjects: Subject[];
  exams: Exam[];
  allocations: SeatAllocation[];
}
