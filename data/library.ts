export const courses = {
  "cs1301": { code: "CS 1301", name: "Intro to Computing" },
  "cs1331": { code: "CS 1331", name: "Object-Oriented Programming" },
  "cs1332": { code: "CS 1332", name: "Data Structures & Algorithms" },
} as const;

export type CourseId = keyof typeof courses;

export const library = [
  { id: "lecture-10", course: "cs1301", date: "Fri Nov 13", day: 13 },
  { id: "lecture-9", course: "cs1301", date: "Wed Nov 11", day: 11 },
  { id: "lecture-8", course: "cs1301", date: "Mon Nov 9", day: 9 },
  { id: "lecture-7", course: "cs1301", date: "Fri Nov 6", day: 6 },
  { id: "lecture-6", course: "cs1301", date: "Wed Nov 4", day: 4 },
  { id: "hash-tables", course: "cs1332", date: "Nov 18", day: 18 },
  { id: "linked-lists", course: "cs1332", date: "Nov 14", day: 14 },
  { id: "interfaces", course: "cs1331", date: "Nov 19", day: 19 },
  { id: "objects-and-state", course: "cs1331", date: "Nov 12", day: 12 },
] as const;
