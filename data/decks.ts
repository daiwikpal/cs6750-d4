export interface Slide {
  n: number;
  title: string;
  kind?: "title" | "section" | "content";
  sec?: string; // big number for section dividers
  topic?: string; // small uppercase topic label on content slides
  bullets?: string[];
  code?: string[]; // lines of a code block
}

export const lecture9: Slide[] = [
  { n: 1, title: "Lecture 9: Binary Search", kind: "title" },
  { n: 2, title: "The search problem", kind: "section", sec: "1" },
  { n: 3, title: "Linear search", kind: "content", topic: "1 · THE SEARCH PROBLEM", bullets: ["Check items one by one", "1,000,000 items → up to 1,000,000 checks", "Works on any list, sorted or not"] },
  { n: 4, title: "Binary search", kind: "section", sec: "2" },
  { n: 5, title: "Halving the search space", kind: "content", topic: "2 · BINARY SEARCH", bullets: ["Sorted list, target 37", "Compare with the middle", "Discard the half that can't hold it"] },
  { n: 6, title: "Binary search: why it's fast", kind: "content", topic: "2 · BINARY SEARCH", bullets: ["Check the middle item", "Throw away the half that can't hold the target", "Repeat on what is left", "Worst case: about log2(n) comparisons"] },
  { n: 7, title: "Worked example", kind: "content", topic: "2 · BINARY SEARCH" },
  { n: 8, title: "Implementation", kind: "section", sec: "3" },
  { n: 9, title: "Loop version", kind: "content", topic: "3 · IMPLEMENTATION", code: [
    "def binary_search(items, target):",
    "    low, high = 0, len(items) - 1",
    "    while low <= high:",
    "        mid = (low + high) // 2",
    "        if items[mid] == target: return mid",
    "        if items[mid] < target: low = mid + 1",
    "        else: high = mid - 1",
    "    return -1",
  ] },
  { n: 10, title: "Off-by-one errors", kind: "content", topic: "3 · IMPLEMENTATION", bullets: ["while low <= high, not <", "mid + 1 and mid − 1, or you loop forever", "Test with 1 item and 2 items"] },
  { n: 11, title: "Recursion", kind: "section", sec: "4" },
  { n: 12, title: "Recursive version", kind: "content", topic: "4 · RECURSION", code: [
    "def bsearch(items, target, low, high):",
    "    if low > high: return -1",
    "    mid = (low + high) // 2",
    "    if items[mid] == target: return mid",
    "    if items[mid] < target:",
    "        return bsearch(items, target, mid + 1, high)",
    "    return bsearch(items, target, low, mid - 1)",
  ], bullets: ["Each call searches half of the list"] },
  { n: 13, title: "Recursive vs iterative", kind: "content", topic: "4 · RECURSION", bullets: ["Recursive: each call adds a stack frame", "Iterative: one loop and a few variables", "Same comparisons, different memory use"] },
  { n: 14, title: "Summary", kind: "content", bullets: ["Binary search halves the list on every comparison.", "About log2(n) comparisons: 1,000,000 items → 20", "Needs a sorted list"] },
];

export const lecture10: Slide[] = [
  { n: 1, title: "Lecture 10: Sorting Basics", kind: "title" },
  { n: 2, title: "Why sort", kind: "section", sec: "1" },
  { n: 3, title: "What sorting gives you", kind: "content", topic: "1 · WHY SORT", bullets: ["Find things fast", "Binary search needs a sorted list", "Order makes patterns visible"] },
  { n: 4, title: "Simple sorts", kind: "section", sec: "2" },
  { n: 5, title: "Selection sort", kind: "content", topic: "2 · SIMPLE SORTS", bullets: ["Find the smallest, put it first", "Repeat on what is left", "About n² comparisons"] },
  { n: 6, title: "Insertion sort", kind: "content", topic: "2 · SIMPLE SORTS", bullets: ["Take the next item", "Slide it into place", "Fast when nearly sorted"] },
  { n: 7, title: "Faster sorting", kind: "section", sec: "3" },
  { n: 8, title: "Merge sort: the idea", kind: "content", topic: "3 · FASTER SORTING", bullets: ["Split the list in half", "Sort each half", "Merge two sorted halves in order"] },
  { n: 9, title: "Summary", kind: "content", bullets: ["Simple sorts are about n²", "Merge sort divides and conquers"] },
];

export const lecture8: Slide[] = [
  { n: 1, title: "Lecture 8: Big-O Notation", kind: "title" },
  { n: 2, title: "Measuring algorithms", kind: "section", sec: "1" },
  { n: 3, title: "Counting steps", kind: "content", topic: "1 · MEASURING ALGORITHMS", bullets: ["Time depends on the machine", "Count the steps instead", "3n + 5 steps for a list of n"] },
  { n: 4, title: "Big-O notation", kind: "content", topic: "1 · MEASURING ALGORITHMS", bullets: ["How work grows with n", "O(1), O(log n), O(n), O(n²)"] },
  { n: 5, title: "Simplifying", kind: "section", sec: "2" },
  { n: 6, title: "Dominant terms", kind: "content", topic: "2 · SIMPLIFYING", bullets: ["Keep the fastest-growing term", "3n² + 10n → O(n²)"] },
  { n: 7, title: "Dropping constants", kind: "content", topic: "2 · SIMPLIFYING", bullets: ["Constants don't change the shape", "3n + 5 → O(n)", "n / 2 → O(n)"] },
  { n: 8, title: "Summary", kind: "content", bullets: ["Big-O describes growth, not seconds", "Drop smaller terms and constants"] },
];

export const lecture7: Slide[] = [
  { n: 1, title: "Lecture 7: Linear Search", kind: "title" },
  { n: 2, title: "Searching a list", kind: "section", sec: "1" },
  { n: 3, title: "Linear search", kind: "content", topic: "1 · SEARCHING A LIST", bullets: ["Check items one at a time", "Stop when you find the target", "Worst case: check every item"] },
  { n: 4, title: "Summary", kind: "content", bullets: ["Works on any list, sorted or not", "n items → up to n checks"] },
];

export const lecture6: Slide[] = [
  { n: 1, title: "Lecture 6: Lists and Indexing", kind: "title" },
  { n: 2, title: "Lists", kind: "section", sec: "1" },
  { n: 3, title: "Lists and indexing", kind: "content", topic: "1 · LISTS", bullets: ["A list holds items in order", "Indexes start at 0", "my_list[0] is the first item"], code: ["my_list = [3, 6, 9, 12]", "my_list[0]   # 3", "my_list[-1]  # 12"] },
  { n: 4, title: "Summary", kind: "content", bullets: ["Index from 0", "The last index is len(my_list) - 1"] },
];
