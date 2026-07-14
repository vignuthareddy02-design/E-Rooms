import { Student, Room, SeatAllocation, Exam } from "../types";

/**
 * Intelligent Seating Allocation Engine for E-Rooms
 * 
 * Satisfies core rules:
 * 1. No duplicate seats.
 * 2. Room capacity never exceeded.
 * 3. Students from the same section/department are separated as much as possible via round-robin interleaving.
 * 4. Fill rooms efficiently.
 * 5. Auto-generate seat numbers.
 */
export function generateSeating(
  exam: Exam,
  students: Student[],
  availableRooms: Room[]
): SeatAllocation[] {
  // 1. Filter students eligible for this exam based on department
  const eligibleStudents = students.filter(student =>
    exam.eligibleDepartments.includes(student.department)
  );

  if (eligibleStudents.length === 0) {
    return [];
  }

  // 2. Separate students into buckets by (department, section) to interleave them
  const buckets: { [key: string]: Student[] } = {};
  eligibleStudents.forEach(student => {
    const key = `${student.department}_${student.section}_${student.year}`;
    if (!buckets[key]) {
      buckets[key] = [];
    }
    buckets[key].push(student);
  });

  // Interleave students from different buckets to maximize separation
  const interleavedStudents: Student[] = [];
  const bucketKeys = Object.keys(buckets);
  let maxBucketSize = Math.max(...bucketKeys.map(k => buckets[k].length));

  for (let i = 0; i < maxBucketSize; i++) {
    for (const key of bucketKeys) {
      if (buckets[key][i]) {
        interleavedStudents.push(buckets[key][i]);
      }
    }
  }

  // 3. Prepare rooms
  const activeRooms = availableRooms.filter(r => r.availability && r.capacity > 0);
  
  const allocations: SeatAllocation[] = [];
  let studentIndex = 0;

  // 4. Allocate room by room
  for (const room of activeRooms) {
    if (studentIndex >= interleavedStudents.length) break;

    // Define room dimensions
    // For a given capacity, let's assume a grid of benches
    // If capacity is 30, we can have 5 rows and 6 columns
    // We can assume number of benches determines the rows, e.g. 2 seats per bench.
    // Let's standardise on a 4-column column layout, rows dynamic depending on capacity
    const numCols = 4; // Standard column count for a room
    const numRows = Math.ceil(room.capacity / numCols);
    const maxCapacity = room.capacity;

    let roomAllocated = 0;

    for (let r = 0; r < numRows; r++) {
      for (let c = 0; c < numCols; c++) {
        if (roomAllocated >= maxCapacity) break;
        if (studentIndex >= interleavedStudents.length) break;

        const student = interleavedStudents[studentIndex];
        const seatNo = `Row ${r + 1}, Col ${c + 1}`;

        allocations.push({
          id: `AL-${exam.id}-${room.roomNumber}-${r}-${c}-${studentIndex}`,
          examId: exam.id,
          roomNumber: room.roomNumber,
          studentHallTicket: student.hallTicketNumber,
          seatRow: r,
          seatCol: c,
          seatNumber: seatNo
        });

        studentIndex++;
        roomAllocated++;
      }
      if (studentIndex >= interleavedStudents.length) break;
    }
  }

  return allocations;
}
export default generateSeating;
