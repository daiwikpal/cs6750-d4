// Seed data for Post Lecture Metrics, Retention and the Start of lecture block.
// Every number shown on those screens comes from this file. Do not hand-type numbers in components.
import type { Checkpoint } from "./checkpoints";

export type SectionId = "a" | "b";
export type NextChoice = "Recap" | "Re-ask" | "None";
export type MetricsDeck = "lecture-6" | "lecture-7" | "lecture-8" | "lecture-9";

/** One stacked-bar segment. `key` is the choice letter, a typed-number bucket, "other" or "NS". */
export interface Segment {
  key: string;
  label: string; // text shown inside the segment and in tooltips: "C 500,000", "10", "Not sure"
  count: number;
  correct?: boolean;
}

export interface QuestionResult {
  id: string; // "q1"
  slide: number; // the "Slide N" link
  question: string;
  kind: "mc" | "number";
  answered: number;
  correct: number;
  segments: Segment[]; // display order; "Not sure" is always last when present
  misconception: { key: string; label: string; source: "AI suggested" | "Edited by you" };
}

/** A Start of lecture item that was asked in this lecture (shown only in the Retention section). */
export interface RetentionPoint { lecture: string; answered: number; correct: number }

export interface StudentRow { id: string; answered: string; correct: number; notSure: number; past: string }

export interface SectionMetrics {
  name: string; // "Section A"
  date: string; // "Nov 11, 9:30 AM"
  signedIn: number;
  timeOnQuestions: string; // "4.5 min"
  questions: QuestionResult[];
  retention: { topic: string; points: RetentionPoint[] } | null;
  students: StudentRow[];
}

export interface LectureMetrics {
  deck: MetricsDeck;
  title: string;
  nextLecture: string | null; // "Lecture 10" for the latest taught lecture, else null (no For Lecture column)
  sections: Record<SectionId, SectionMetrics>;
}

export const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

/** Signal rule (PLAN §1.3). Used everywhere a result appears. */
export function signal(answered: number, signedIn: number): "clear" | "partial" | "weak" {
  const r = answered / signedIn;
  return r >= 0.85 ? "clear" : r >= 0.7 ? "partial" : "weak";
}

/** Default For Lecture 10 choice (PLAN §1.3), always computed from Section A. */
export function defaultChoice(q: QuestionResult, signedIn: number): NextChoice {
  if (signal(q.answered, signedIn) === "weak") return "Re-ask";
  return q.correct / q.answered < 0.5 ? "Recap" : "None";
}

export const choiceMinutes: Record<NextChoice, number> = { Recap: 3, "Re-ask": 1, None: 0 };
export const BUDGET_MINUTES = 5;

const L9_A_STUDENTS: StudentRow[] = [
  { id: "903418802", answered: "3 of 3", correct: 0, notSure: 2, past: "Listed 3 of 3 times" },
  { id: "903415564", answered: "2 of 3", correct: 0, notSure: 2, past: "Listed 2 of 3 times" },
  { id: "903422190", answered: "3 of 3", correct: 0, notSure: 0, past: "Listed 1 of 3 times" },
  { id: "903407731", answered: "1 of 3", correct: 0, notSure: 1, past: "Listed 1 of 3 times" },
];

const q9 = {
  q1: {
    id: "q1", slide: 6, kind: "mc" as const,
    question: "Binary search on a sorted list of 1,000,000 items. About how many comparisons in the worst case?",
    misconception: { key: "C", label: "C: halving once", source: "AI suggested" as const },
  },
  q2: {
    id: "q2", slide: 7, kind: "number" as const,
    question: "A sorted list has 1,000 items. In the worst case, about how many comparisons does binary search need?",
    misconception: { key: "500", label: "500: halving once", source: "AI suggested" as const },
  },
  q3: {
    id: "q3", slide: 13, kind: "mc" as const,
    question: "Which version of binary search uses more memory: recursive or iterative?",
    misconception: { key: "B", label: "B: stack uses no memory", source: "Edited by you" as const },
  },
};

const q1Segs = (a: number, b: number, c: number, d: number, ns: number): Segment[] => [
  { key: "A", label: "A 20", count: a, correct: true },
  { key: "B", label: "B 1,000", count: b },
  { key: "C", label: "C 500,000", count: c },
  { key: "D", label: "D 1,000,000", count: d },
  { key: "NS", label: "Not sure", count: ns },
];
const q2Segs = (ten: number, five: number, thousand: number, other: number, ns: number): Segment[] => [
  { key: "10", label: "10", count: ten, correct: true },
  { key: "500", label: "500", count: five },
  { key: "1000", label: "1,000", count: thousand },
  { key: "other", label: "Other", count: other },
  { key: "NS", label: "Not sure", count: ns },
];
const q3Segs = (a: number, b: number, c: number, d: number): Segment[] => [
  { key: "A", label: "A Recursive", count: a, correct: true },
  { key: "B", label: "B Iterative", count: b },
  { key: "C", label: "C Same", count: c },
  { key: "D", label: "D Depends", count: d },
];

const listsSegs = (a: number, b: number, c: number, d: number, ns: number): Segment[] => [
  { key: "A", label: "A 6", count: a },
  { key: "B", label: "B 9", count: b, correct: true },
  { key: "C", label: "C 12", count: c },
  { key: "D", label: "D Error", count: d },
  { key: "NS", label: "Not sure", count: ns },
];
const linearSegs = (a: number, b: number, c: number, d: number, ns: number): Segment[] => [
  { key: "A", label: "A 10", count: a },
  { key: "B", label: "B 500", count: b },
  { key: "C", label: "C 1,000", count: c, correct: true },
  { key: "D", label: "D 1", count: d },
  { key: "NS", label: "Not sure", count: ns },
];
const constantsSegs = (a: number, b: number, c: number, d: number, ns: number): Segment[] => [
  { key: "A", label: "A O(1)", count: a },
  { key: "B", label: "B O(n)", count: b, correct: true },
  { key: "C", label: "C O(3n + 5)", count: c },
  { key: "D", label: "D O(n²)", count: d },
  { key: "NS", label: "Not sure", count: ns },
];

export const lectureMetrics: Record<MetricsDeck, LectureMetrics> = {
  "lecture-9": {
    deck: "lecture-9", title: "Lecture 9: Binary Search", nextLecture: "Lecture 10",
    sections: {
      a: {
        name: "Section A", date: "Nov 11, 9:30 AM", signedIn: 52, timeOnQuestions: "4.5 min",
        questions: [
          { ...q9.q1, answered: 48, correct: 18, segments: q1Segs(18, 4, 20, 2, 4) },
          { ...q9.q2, answered: 50, correct: 33, segments: q2Segs(33, 8, 4, 3, 2) },
          { ...q9.q3, answered: 31, correct: 22, segments: q3Segs(22, 6, 3, 0) },
        ],
        retention: { topic: "Dropping constants", points: [{ lecture: "L8", answered: 49, correct: 20 }, { lecture: "L9", answered: 51, correct: 38 }] },
        students: L9_A_STUDENTS,
      },
      b: {
        name: "Section B", date: "Nov 11, 2:00 PM", signedIn: 48, timeOnQuestions: "4 min",
        questions: [
          { ...q9.q1, answered: 46, correct: 29, segments: q1Segs(29, 3, 10, 1, 3) },
          { ...q9.q2, answered: 45, correct: 35, segments: q2Segs(35, 5, 2, 1, 2) },
          { ...q9.q3, answered: 42, correct: 30, segments: q3Segs(30, 8, 3, 1) },
        ],
        retention: null,
        students: [
          { id: "903400138", answered: "3 of 3", correct: 0, notSure: 1, past: "Listed 3 of 3 times" },
          { id: "903400549", answered: "2 of 3", correct: 0, notSure: 2, past: "Listed 1 of 3 times" },
        ],
      },
    },
  },
  "lecture-8": {
    deck: "lecture-8", title: "Lecture 8: Big-O Notation", nextLecture: null,
    sections: {
      a: {
        name: "Section A", date: "Nov 9, 9:30 AM", signedIn: 52, timeOnQuestions: "1.5 min",
        questions: [{
          id: "q1", slide: 7, kind: "mc", question: "An algorithm takes 3n + 5 steps. What is its Big-O?",
          answered: 49, correct: 20, segments: constantsSegs(3, 20, 22, 2, 2),
          misconception: { key: "C", label: "C: keeps the constants", source: "AI suggested" },
        }],
        retention: null,
        students: [
          { id: "903418802", answered: "1 of 1", correct: 0, notSure: 0, past: "Listed 2 of 2 times" },
          { id: "903415564", answered: "1 of 1", correct: 0, notSure: 1, past: "Listed 1 of 2 times" },
          { id: "903422190", answered: "1 of 1", correct: 0, notSure: 0, past: "Not listed before" },
          { id: "903407731", answered: "0 of 1", correct: 0, notSure: 0, past: "Not listed before" },
          { id: "903400275", answered: "1 of 1", correct: 0, notSure: 1, past: "Listed 1 of 2 times" },
        ],
      },
      b: {
        name: "Section B", date: "Nov 9, 2:00 PM", signedIn: 48, timeOnQuestions: "1.5 min",
        questions: [{
          id: "q1", slide: 7, kind: "mc", question: "An algorithm takes 3n + 5 steps. What is its Big-O?",
          answered: 44, correct: 24, segments: constantsSegs(2, 24, 15, 1, 2),
          misconception: { key: "C", label: "C: keeps the constants", source: "AI suggested" },
        }],
        retention: null,
        students: [
          { id: "903400138", answered: "1 of 1", correct: 0, notSure: 0, past: "Listed 2 of 2 times" },
          { id: "903400549", answered: "1 of 1", correct: 0, notSure: 1, past: "Not listed before" },
          { id: "903400686", answered: "0 of 1", correct: 0, notSure: 0, past: "Listed 1 of 2 times" },
        ],
      },
    },
  },
  "lecture-7": {
    deck: "lecture-7", title: "Lecture 7: Linear Search", nextLecture: null,
    sections: {
      a: {
        name: "Section A", date: "Nov 6, 9:30 AM", signedIn: 50, timeOnQuestions: "2 min",
        questions: [{
          id: "q1", slide: 3, kind: "mc", question: "Linear search on an unsorted list of 1,000 items. In the worst case, how many items does it check?",
          answered: 49, correct: 40, segments: linearSegs(2, 5, 40, 1, 1),
          misconception: { key: "B", label: "B: stops halfway", source: "AI suggested" },
        }],
        retention: { topic: "Lists and indexing", points: [{ lecture: "L6", answered: 48, correct: 28 }, { lecture: "L7", answered: 47, correct: 38 }] },
        students: [
          { id: "903418802", answered: "1 of 1", correct: 0, notSure: 1, past: "Listed 1 of 1 times" },
          { id: "903400412", answered: "0 of 1", correct: 0, notSure: 0, past: "Not listed before" },
        ],
      },
      b: {
        name: "Section B", date: "Nov 6, 2:00 PM", signedIn: 47, timeOnQuestions: "2 min",
        questions: [{
          id: "q1", slide: 3, kind: "mc", question: "Linear search on an unsorted list of 1,000 items. In the worst case, how many items does it check?",
          answered: 44, correct: 37, segments: linearSegs(1, 4, 37, 1, 1),
          misconception: { key: "B", label: "B: stops halfway", source: "AI suggested" },
        }],
        retention: { topic: "Lists and indexing", points: [{ lecture: "L6", answered: 45, correct: 30 }, { lecture: "L7", answered: 44, correct: 37 }] },
        students: [{ id: "903400138", answered: "1 of 1", correct: 0, notSure: 0, past: "Listed 1 of 1 times" }],
      },
    },
  },
  "lecture-6": {
    deck: "lecture-6", title: "Lecture 6: Lists and Indexing", nextLecture: null,
    sections: {
      a: {
        name: "Section A", date: "Nov 4, 9:30 AM", signedIn: 51, timeOnQuestions: "1 min",
        questions: [{
          id: "q1", slide: 3, kind: "mc", question: "my_list = [3, 6, 9, 12]. What is my_list[2]?",
          answered: 48, correct: 28, segments: listsSegs(15, 28, 3, 1, 1),
          misconception: { key: "A", label: "A: counts from 1", source: "AI suggested" },
        }],
        retention: null,
        students: [
          { id: "903418802", answered: "1 of 1", correct: 0, notSure: 1, past: "Not listed before" },
          { id: "903415564", answered: "1 of 1", correct: 0, notSure: 1, past: "Not listed before" },
          { id: "903400275", answered: "0 of 1", correct: 0, notSure: 0, past: "Not listed before" },
        ],
      },
      b: {
        name: "Section B", date: "Nov 4, 2:00 PM", signedIn: 47, timeOnQuestions: "1 min",
        questions: [{
          id: "q1", slide: 3, kind: "mc", question: "my_list = [3, 6, 9, 12]. What is my_list[2]?",
          answered: 45, correct: 30, segments: listsSegs(10, 30, 2, 1, 2),
          misconception: { key: "A", label: "A: counts from 1", source: "AI suggested" },
        }],
        retention: null,
        students: [
          { id: "903400138", answered: "1 of 1", correct: 0, notSure: 1, past: "Not listed before" },
          { id: "903400686", answered: "0 of 1", correct: 0, notSure: 0, past: "Not listed before" },
        ],
      },
    },
  },
};

export const isMetricsDeck = (id: string): id is MetricsDeck => Object.hasOwn(lectureMetrics, id);

/* ---------- Send to TAs (Lecture 9 only) ---------- */

export const TA_GROUP = { name: "CS 1301 TAs", count: 5 };

/** One numbered item per misconception, grouped by label. Parts refer to Lecture 9 questions and segment keys. */
export const taMisconceptions = [
  {
    heading: "Halving once, not repeatedly",
    parts: [
      { q: "q1", key: "C", phrase: "chose 500,000" },
      { q: "q2", key: "500", phrase: "typed 500" },
    ],
    hear: '"it takes n/2 comparisons"',
    weakAsk: "Ask about halving even if students don't bring it up.",
    tip: "trace 1,000,000 → 1 together and count the halvings (about 20).",
  },
  {
    heading: "The call stack uses no memory",
    parts: [{ q: "q3", key: "B", phrase: 'chose "iterative"' }],
    hear: '"recursion doesn\'t need extra memory"',
    weakAsk: "Ask about recursion even if students don't bring it up.",
    tip: "draw the call stack for bsearch on 8 items.",
  },
];

export const taOnTrackName: Record<string, string> = { q1: "binary search speed", q2: "worked example", q3: "recursive vs iterative" };

export const taPlanPhrase: Record<string, Record<"Recap" | "Re-ask", string>> = {
  q1: { Recap: "recapping halving", "Re-ask": "re-asking the halving question" },
  q2: { Recap: "recapping the worked example", "Re-ask": "re-asking the worked example" },
  q3: { Recap: "recapping the call stack", "Re-ask": "re-asking the recursion question" },
};

/* ---------- Start of lecture (Lecture 10) ---------- */

/** Topic names are always the source slide's title. */
export const topicNames: Record<string, string> = {
  q1: "Binary search: why it's fast",
  q2: "Worked example",
  q3: "Recursive vs iterative",
};

const startBase = { est: "~1 min", minutes: 1, afterLabel: "After Title", label: "" };

/** New-numbers question used when a Lecture 9 question is set to Recap or Re-ask. */
export const startQuestionFor: Record<string, Checkpoint> = {
  q1: {
    ...startBase, id: "start-q1", recapFrom: "Lecture 9", kind: "mc", sourceSlides: [6], sourceTitle: "Binary search: why it's fast",
    question: "Binary search on a sorted list of 4,000,000 items. About how many comparisons in the worst case?",
    choices: [
      { letter: "A", text: "22", correct: true },
      { letter: "B", text: "2,000", misconception: "takes the square root" },
      { letter: "C", text: "2,000,000", misconception: "halving once" },
      { letter: "D", text: "4,000,000", misconception: "treats it like linear search" },
    ],
    why: "Each comparison halves what is left: 4,000,000 → 2,000,000 → 1,000,000 … about 22 halvings.",
    finals: { A: 34, B: 3, C: 9, D: 2, NS: 3 },
  },
  q2: {
    ...startBase, id: "start-q2", recapFrom: "Lecture 9", kind: "number", sourceSlides: [7], sourceTitle: "Worked example",
    question: "A sorted list has 2,000 items. In the worst case, about how many comparisons does binary search need?",
    correctNumber: 11, correctBucket: "11",
    finals: { "11": 36, "1000": 7, "2000": 3, other: 2, NS: 2 },
  },
  q3: {
    ...startBase, id: "start-q3", recapFrom: "Lecture 9", kind: "mc", sourceSlides: [13], sourceTitle: "Recursive vs iterative",
    question: "For a sorted list of 1,000,000 items, which version of binary search keeps more data in memory while it runs?",
    choices: [
      { letter: "A", text: "Recursive", correct: true },
      { letter: "B", text: "Iterative", misconception: "stack uses no memory" },
      { letter: "C", text: "They use the same", misconception: "doesn't count the call stack" },
      { letter: "D", text: "Neither uses extra memory", misconception: "stack uses no memory" },
    ],
    finals: { A: 36, B: 7, C: 4, D: 1, NS: 2 },
  },
};

/** Retention check candidates for Lecture 10, already ordered by the selection rule (PLAN §6). Swap moves to the next one. */
export const retentionCandidates: { topic: string; lastAsked: string; question: Checkpoint }[] = [
  {
    topic: "Lists and indexing", lastAsked: "Lecture 7",
    question: {
      ...startBase, id: "start-retention-lists", recapFrom: "Lecture 7", kind: "mc", sourceSlides: [3], sourceTitle: "Lists and indexing",
      question: "my_list = [4, 8, 15, 16, 23]. What is my_list[3]?",
      choices: [
        { letter: "A", text: "15", misconception: "counts from 1" },
        { letter: "B", text: "16", correct: true },
        { letter: "C", text: "23", misconception: "last item" },
        { letter: "D", text: "Error" },
      ],
      finals: { A: 6, B: 40, C: 2, D: 1, NS: 1 },
    },
  },
  {
    topic: "Linear search", lastAsked: "Lecture 7",
    question: {
      ...startBase, id: "start-retention-linear", recapFrom: "Lecture 7", kind: "mc", sourceSlides: [3], sourceTitle: "Linear search",
      question: "Linear search on an unsorted list of 2,000 items. In the worst case, how many items does it check?",
      choices: [
        { letter: "A", text: "11", misconception: "uses the binary search count" },
        { letter: "B", text: "1,000", misconception: "stops halfway" },
        { letter: "C", text: "2,000", correct: true },
        { letter: "D", text: "1", misconception: "only checks the first item" },
      ],
      finals: { A: 3, B: 5, C: 40, D: 1, NS: 1 },
    },
  },
];

/* ---------- Retention grid (Library, CS 1301) ---------- */

export const retentionLectures = [
  { key: "lecture-6", short: "L6", date: "Nov 4" },
  { key: "lecture-7", short: "L7", date: "Nov 6" },
  { key: "lecture-8", short: "L8", date: "Nov 9" },
  { key: "lecture-9", short: "L9", date: "Nov 11" },
  { key: "lecture-10", short: "L10", date: "Nov 13" },
] as const;

/** A past result. `href` opens that lecture's Post Lecture Metrics at the question. Values are Section A. */
export interface RetentionCell { pct?: number; weak?: string; href: string }

export interface RetentionRow {
  topic: string;
  /** Which Lecture 10 Start of lecture item plans this topic: a Lecture 9 question id, or "retention:<topic>". */
  planKey: string;
  cells: Partial<Record<"lecture-6" | "lecture-7" | "lecture-8" | "lecture-9", RetentionCell>>;
  /** Next check shown when the topic is not planned for Lecture 10. */
  nextIfUnplanned: string;
}

export const retentionRows: RetentionRow[] = [
  {
    topic: "Lists and indexing", planKey: "retention:Lists and indexing", nextIfUnplanned: "Lecture 11",
    cells: { "lecture-6": { pct: 58, href: "/lectures/lecture-6?section=a#q1" }, "lecture-7": { pct: 81, href: "/lectures/lecture-7?section=a#retention" } },
  },
  {
    topic: "Linear search", planKey: "retention:Linear search", nextIfUnplanned: "Lecture 11",
    cells: { "lecture-7": { pct: 82, href: "/lectures/lecture-7?section=a#q1" } },
  },
  {
    topic: "Dropping constants", planKey: "none", nextIfUnplanned: "Nov 25",
    cells: { "lecture-8": { pct: 41, href: "/lectures/lecture-8?section=a#q1" }, "lecture-9": { pct: 75, href: "/lectures/lecture-9?section=a#retention" } },
  },
  {
    topic: "Binary search: why it's fast", planKey: "q1", nextIfUnplanned: "Not planned",
    cells: { "lecture-9": { pct: 38, href: "/lectures/lecture-9?section=a#q1" } },
  },
  {
    topic: "Recursive vs iterative", planKey: "q3", nextIfUnplanned: "Not planned",
    cells: { "lecture-9": { weak: "31 of 52 answered", href: "/lectures/lecture-9?section=a#q3" } },
  },
];
