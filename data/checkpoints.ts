export interface Choice {
  letter: string;
  text: string;
  correct?: boolean;
  misconception?: string;
  checkFlag?: string; // e.g. "100 doesn't match a common mistake for this question."
}

export interface Checkpoint {
  id: string;
  recapFrom?: string;
  startKind?: "Recap" | "Re-ask";
  retention?: boolean;
  label: string; // "Checkpoint 1 (11, 12)"
  kind: "mc" | "number";
  sourceSlides: number[];
  sourceTitle: string; // e.g. "Why it's fast"
  afterLabel: string; // "After Why it's fast"
  est: string;
  minutes: number;
  question: string;
  choices?: Choice[];
  why?: string;
  correctNumber?: number;
  finals: Record<string, number>; // letter -> count, or number-bucket keys
  mid?: Record<string, number>; // intermediate snapshot for the simulation
  callout?: string;
  revisitLine?: string;
  correctBucket?: string;
}

export const checkpoints: Record<string, Checkpoint> = {
  r1: {
    id: "r1",
    recapFrom: "Lecture 8",
    label: "Recap R1",
    kind: "mc",
    sourceSlides: [7],
    sourceTitle: "Dropping constants (Lecture 8, slide 7)",
    afterLabel: "After Title",
    est: "~1 min",
    minutes: 1,
    question: "An algorithm takes 7n + 2 steps. What is its Big-O?",
    choices: [
      { letter: "A", text: "O(1)", misconception: "thinks a formula means constant time" },
      { letter: "B", text: "O(n)", correct: true },
      { letter: "C", text: "O(7n + 2)", misconception: "keeps the constants" },
      { letter: "D", text: "O(n²)", misconception: "confuses the term count with the growth rate" },
    ],
    finals: { A: 3, B: 38, C: 7, D: 1, NS: 2 },
    mid: { A: 2, B: 20, C: 4, D: 1, NS: 1 },
  },
  q1: {
    id: "q1",
    label: "Checkpoint 1 (5, 6)",
    kind: "mc",
    sourceSlides: [5, 6],
    sourceTitle: "Binary search: why it's fast",
    afterLabel: "After Binary search: why it's fast",
    est: "~1 min",
    minutes: 1,
    question: "Binary search on a sorted list of 1,000,000 items. About how many comparisons in the worst case?",
    choices: [
      { letter: "A", text: "20", correct: true },
      { letter: "B", text: "100", misconception: "takes the square root instead of the log", checkFlag: "100 doesn't match a common mistake for this question." },
      { letter: "C", text: "500,000", misconception: "halving once, not repeatedly" },
      { letter: "D", text: "1,000,000", misconception: "treats it like linear search" },
    ],
    why: "Each comparison halves what is left: 1,000,000 → 500,000 → 250,000 … about 20 halvings.",
    finals: { A: 18, B: 4, C: 20, D: 2, NS: 4 },
    mid: { A: 12, B: 2, C: 13, D: 1, NS: 3 },
    callout: "Most common answer is C (500,000), 20 students. Only 18 of 48 chose the correct answer, A. Likely misconception: halving once, not repeatedly.",
    revisitLine: "20 of 48 students answered 500,000. They may be halving the list only once.",
  },
  q2: {
    id: "q2",
    label: "Checkpoint 2 (7)",
    kind: "number",
    sourceSlides: [7],
    sourceTitle: "Worked example (7)",
    afterLabel: "After Worked example",
    est: "~1.5 min",
    minutes: 1.5,
    question: "A sorted list has 1,000 items. In the worst case, about how many comparisons does binary search need?",
    correctNumber: 10,
    correctBucket: "10",
    finals: { "10": 33, "500": 8, "1000": 4, other: 3, NS: 2 },
    mid: { "10": 16, "500": 4, "1000": 2, other: 1, NS: 1 },
    callout: "33 of 50 typed the correct number. Most common wrong answer is 500, 8 students. Likely misconception: halving once.",
  },
  q3: {
    id: "q3",
    label: "Checkpoint 3 (13)",
    kind: "mc",
    sourceSlides: [13],
    sourceTitle: "Recursive vs iterative (13)",
    afterLabel: "After Recursive vs iterative",
    est: "~1 min",
    minutes: 1,
    question: "Which version of binary search uses more memory: recursive or iterative?",
    choices: [
      { letter: "A", text: "Recursive", correct: true },
      { letter: "B", text: "Iterative", misconception: "the call stack uses no memory" },
      { letter: "C", text: "They use the same", misconception: "doesn't count the call stack" },
      { letter: "D", text: "It depends on the list size", misconception: "mixes up time and memory" },
    ],
    finals: { A: 22, B: 6, C: 3, D: 0, NS: 0 },
    mid: { A: 11, B: 3, C: 1, D: 0, NS: 0 },
    callout: "22 of 31 chose the correct answer, A. Most common wrong answer is B (Iterative), 6 students. Likely misconception: the call stack uses no memory.",
    revisitLine: "6 of 31 students answered Iterative. They may think the call stack uses no memory.",
  },
};

// Regenerate alternates: same topic, same correct letter, same type, with misconception labels.
export const alternates: Record<string, Checkpoint> = {
  q1: {
    ...checkpoints.q1,
    question: "Binary search on a sorted list of 64,000 items. About how many comparisons in the worst case?",
    choices: [
      { letter: "A", text: "16", correct: true },
      { letter: "B", text: "1,000", misconception: "takes the square root instead of the log" },
      { letter: "C", text: "32,000", misconception: "halving once, not repeatedly" },
      { letter: "D", text: "64,000", misconception: "treats it like linear search" },
    ],
    why: "Each comparison halves what is left: 64,000 → 32,000 → 16,000 … about 16 halvings.",
  },
  q2: {
    ...checkpoints.q2,
    question: "A sorted list has 10,000 items. In the worst case, about how many comparisons does binary search need?",
    correctNumber: 14,
  },
  q3: {
    ...checkpoints.q3,
    question: "Which version of binary search keeps more data in memory while it runs?",
    choices: [
      { letter: "A", text: "Recursive", correct: true },
      { letter: "B", text: "Iterative", misconception: "the call stack uses no memory" },
      { letter: "C", text: "They use the same", misconception: "doesn't count the call stack" },
      { letter: "D", text: "Depends on the target", misconception: "mixes up time and memory" },
    ],
  },
};
