import { checkpoints, type Checkpoint } from "./checkpoints";
import { lecture6, lecture7, lecture8, lecture9, lecture10 } from "./decks";
import { lectureMetrics, isMetricsDeck } from "./metrics";
import type { Slide } from "./decks";
import { courses, library } from "./library";

function miniDeck(title: string, topic: string, bullets: string[]): Slide[] {
  return [{ n: 1, kind: "title", title }, { n: 2, kind: "content", title: topic, bullets }];
}

export const decks = {
  "lecture-6": lecture6, "lecture-7": lecture7, "lecture-8": lecture8, "lecture-9": lecture9, "lecture-10": lecture10,
  "hash-tables": miniDeck("Lecture 12: Hash Tables", "Collisions and chaining", ["A hash maps each key to a bucket.", "Different keys can share a bucket.", "In separate chaining, each bucket holds its own collection of entries."]),
  "linked-lists": miniDeck("Lecture 11: Linked Lists", "Following next pointers", ["The head refers to the first node.", "Each node refers to its successor.", "Traversal stops when the next reference is null."]),
  "interfaces": miniDeck("Lecture 8: Interfaces", "Programming to a contract", ["An interface specifies behavior callers can rely on.", "Separate classes can implement the same interface.", "A caller can depend on the interface rather than a specific implementation."]),
  "objects-and-state": miniDeck("Lecture 7: Objects and State", "State belongs to an instance", ["A class defines fields and behavior.", "Two instances can hold different values in the same field.", "Instance methods act on the receiver."]),
};
export type DeckId = keyof typeof decks;
export const isDeck = (id: string): id is DeckId => Object.hasOwn(decks, id);

export function deckFooter(deck: DeckId) {
  const course = library.find(({ id }) => id === deck)!.course;
  return `${courses[course].code}, ${decks[deck][0].title.split(":")[0]}, Dr. Amanda Smith`;
}

export function questionPlacements(questions: Checkpoint[]) {
  let starts = 0;
  let checkpoints = 0;
  return questions.map((question) => ({ question, after: question.recapFrom ? 1 : question.sourceSlides.at(-1) ?? 1 }))
    .sort((a, b) => a.after - b.after || Number(!!b.question.recapFrom) - Number(!!a.question.recapFrom))
    .map((item) => ({ ...item, number: item.question.recapFrom ? `R${++starts}` : `Q${++checkpoints}` }));
}

type MathQuestion = [number, string, number, number, number, number];
function numericSet(deck: DeckId, entries: MathQuestion[]): Checkpoint[] {
  return entries.map(([slide, question, answer, correct, wrong, unsure], index) => ({
    id: `q${index + 1}`, kind: "number", question, correctNumber: answer, correctBucket: String(answer),
    label: `Checkpoint ${index + 1}`, sourceSlides: [slide],
    sourceTitle: `${decks[deck][slide - 1].title} (${slide})`,
    afterLabel: `After ${decks[deck][slide - 1].title}`, est: "~1 min", minutes: 1,
    finals: { [answer]: correct, other: wrong, NS: unsure },
  }));
}

export const generated: Record<DeckId, Checkpoint[]> = {
  "lecture-6": historicalQuestions("lecture-6"),
  "lecture-7": historicalQuestions("lecture-7"),
  "lecture-8": historicalQuestions("lecture-8"),
  "hash-tables": numericSet("hash-tables", [[2, "Two distinct keys hash to the same index. How many buckets do they share?", 1, 38, 7, 2]]),
  "linked-lists": numericSet("linked-lists", [[2, "How many next links do you follow from the head to reach the third node?", 2, 35, 9, 3]]),
  "interfaces": numericSet("interfaces", [[2, "Two separate classes implement the same interface. How many interface types does their shared contract require?", 1, 36, 7, 4]]),
  "objects-and-state": numericSet("objects-and-state", [[2, "Two objects each have their own instance field called count. How many separate count values exist?", 2, 37, 6, 3]]),
  "lecture-9": [checkpoints.q1, checkpoints.q2, checkpoints.q3],
  "lecture-10": numericSet("lecture-10", [
    [6, "In insertion sort, how many items can the already-sorted prefix gain in one pass?", 1, 34, 8, 3],
    [8, "How many sorted sublists are combined in one merge step?", 2, 38, 5, 2],
  ]).map((q, i) => ({ ...q, id: `q${i + 2}`, label: `Checkpoint ${i + 2}` })),
};

generated["lecture-10"].unshift({
  id: "q1", kind: "mc", label: "Checkpoint 1",
  sourceSlides: [5], sourceTitle: "Selection sort (5)", afterLabel: "After Selection sort",
  question: "After the first pass of selection sort, what is guaranteed?",
  choices: [
    { letter: "A", text: "The smallest item is in its final position.", correct: true },
    { letter: "B", text: "The entire list is sorted.", misconception: "One pass places only one item." },
    { letter: "C", text: "The largest item is in its final position." },
    { letter: "D", text: "The first half of the list is sorted." },
  ],
  why: "The first pass scans the remaining items and moves the minimum to the front.",
  finals: { A: 30, B: 11, C: 4, D: 2, NS: 2 }, minutes: 1, est: "~1 min",
});

generated["lecture-10"].push({
  id: "q4", kind: "mc", label: "Checkpoint 4", sourceSlides: [3], sourceTitle: "What sorting gives you", afterLabel: "After What sorting gives you",
  question: "Which of these needs the list to be sorted first?",
  choices: ["Binary search", "Linear search", "Finding the length", "Printing every item"].map((text, i) => ({ letter: "ABCD"[i], text, correct: i === 0 })),
  finals: { A: 40, B: 6, C: 2, D: 1, NS: 2 }, minutes: 1, est: "~1 min",
});

function historicalQuestions(deck: "lecture-6" | "lecture-7" | "lecture-8"): Checkpoint[] {
  return lectureMetrics[deck].sections.a.questions.map((q, i) => ({
    id: q.id, kind: q.kind, question: q.question, label: `Checkpoint ${i + 1}`,
    sourceSlides: [q.slide], sourceTitle: decks[deck][q.slide - 1].title, afterLabel: `After slide ${q.slide}`,
    minutes: 1, est: "~1 min", finals: Object.fromEntries(q.segments.map((s) => [s.key, s.count])),
    choices: q.segments.filter((s) => s.key !== "NS").map((s) => ({ letter: s.key, text: s.label.slice(2), correct: s.correct })),
  }));
}

/** Keep the historical metrics separate from future edits to the deck. */
export function initialQuestions(deck: DeckId): Checkpoint[] {
  return isMetricsDeck(deck) ? generated[deck].map((q) => deck === "lecture-9" && q.id === "q1"
    ? { ...q, choices: q.choices?.map((c) => c.letter === "B" ? { ...c, text: "1,000" } : c) }
    : q) : [];
}
