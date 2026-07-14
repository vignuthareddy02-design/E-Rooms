import fs from "fs";
import path from "path";
import { DBState } from "../types";
import {
  initialDepartments,
  initialStudents,
  initialFaculty,
  initialRooms,
  initialSubjects,
  initialExams,
  initialAllocations,
} from "../data/seedData";

// Store db.json in src/data/db.json
const DB_FILE = path.join(process.cwd(), "src", "data", "db.json");

// Ensure data directory exists
const dir = path.dirname(DB_FILE);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

export function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Failed to read database file, seeding instead:", err);
  }

  // Create default seeded DB
  const defaultDB: DBState = {
    departments: initialDepartments,
    students: initialStudents,
    faculty: initialFaculty,
    rooms: initialRooms,
    subjects: initialSubjects,
    exams: initialExams,
    allocations: initialAllocations,
  };

  saveDB(defaultDB);
  return defaultDB;
}

export function saveDB(state: DBState): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write to database file:", err);
  }
}
