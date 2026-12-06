export const MAYA_ID = "903412345";

export const studentsTabRows = [
  { id: "903418802", answered: "3 of 3", correct: 0, notSure: 2, pattern: "Wrong or Not sure on all 3", past: "Listed 3 of 3 times" },
  { id: "903415564", answered: "2 of 3", correct: 0, notSure: 2, pattern: "Not sure on both answers", past: "Listed 2 of 3 times" },
  { id: "903422190", answered: "3 of 3", correct: 0, notSure: 0, pattern: "Answered all 3, none right. Chose 500,000 on Q1", past: "Listed 1 of 3 times" },
  { id: "903407731", answered: "1 of 3", correct: 0, notSure: 1, pattern: "Answered 1 of 3 (Not sure)", past: "Listed 1 of 3 times" },
];

const generated: string[] = Array.from({ length: 50 }, (_, i) => String(903400001 + i * 137));

export const validIds = new Set<string>([
  MAYA_ID,
  ...studentsTabRows.map((r) => r.id),
  ...generated,
]);
