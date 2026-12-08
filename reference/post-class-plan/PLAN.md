# PLAN.md: Post Lecture Metrics redesign and fixes (D4)

This plan updates the existing **Lecture Checks** Next.js prototype (runs at `http://localhost:3000`). It replaces the three-tab post-lecture page with **one simple page** that answers the D3 TA's central question, **"What does the professor do next?"**, and adds the features and fixes that support it.

**Before you write code:**

1. Open the four mockups in `mockups/` in a browser. They are interactive: the Recap / Re-ask / None choices update the time bar, and the Section switcher changes the data.
2. Look at the matching images in `screenshots/`.
3. Match their layout, wording and numbers. Where this file and a mockup disagree, this file wins.

| Mockup | Screenshot | Replaces or adds |
|---|---|---|
| `mockups/post-class.html` | ![](screenshots/post-class.png) | Replaces `/lectures/lecture-9` (Content / Lecture / Students tabs) |
| `mockups/send-to-tas.html` | ![](screenshots/send-to-tas.png) | New popup from "Send to TAs" |
| `mockups/lecture-10-sidebar.html` | ![](screenshots/lecture-10-sidebar.png) | Where "Open Lecture 10" lands |
| `mockups/retention.html` | ![](screenshots/retention.png) | New Retention tab in the Library |

---

## 0. Ground rules

- **Show data with labels, not sentences.** Post Lecture Metrics is data analysis of the students' answers. Use bars, numbers and short labels. No paragraphs, no "what stands out" prose.
- **Separate sections with headings** (Summary, Questions, Next lecture, Retention, Students), each with a 1 px rule under it.
- **Make it look like a real website.** Don't join metadata with "·". Lay out metadata items side by side with spacing ("Nov 11, 9:30 AM   52 students signed in"), and use labeled stat boxes, links and tags.
- **Keep the existing app style:** Arial, the existing color tokens, 1 px borders, 4 px radius, and no gradients, glows, shadows, emoji or icon clutter. Everything in the earlier "AI tropes" ban list still applies.
- **One name per thing.** Use the glossary below exactly, everywhere.
- **The numbers must agree everywhere.** Use only the seed data in Section 10.

### Glossary (use these exact words)

| Term | Meaning |
|---|---|
| **Post Lecture Metrics** | The page for one taught lecture (the button in the Library already uses this name) |
| **Recap** | Reteach, then check: re-show the source slide (~2 min), then re-ask with new numbers (~1 min). 3 min in total. For when many students clearly got it wrong. |
| **Re-ask** | Ask again with new numbers, no reteaching. 1 min. For when the result is unclear, or to check memory. |
| **Retention check** | A Re-ask of an older topic that the system picks automatically for the start of each lecture |
| **Start of lecture** | The block of Recaps and Re-asks inserted after a deck's title slide |
| **Retention** | How well a topic is remembered over time (a section on Post Lecture Metrics, and a tab in the Library) |
| **For Lecture 10** | The next-step column on each question (Recap / Re-ask / None) |
| **Signal** | How many signed-in students answered a question (Clear / Partial / Weak) |
| **Topic name** | Always the **source slide's title**, e.g. "Binary search: why it's fast", "Recursive vs iterative", "Dropping constants". Never invent a second name for the same topic. |

### TA feedback → what answers it

| D3 TA comment | Answered by |
|---|---|
| "What actions does the group want instructors to take?" / "What would an instructor do differently?" | The **For Lecture 10** column and the **Next lecture** section (§1) |
| "Do instructors… address them at the start of the next lecture? How would the system support that in a realistic way?" | **Open Lecture 10** lands on question generation with the Start of lecture block ready (§4) |
| "Pausing for questions takes class time… estimating how long each question will take" | Minutes on every choice, the 5-minute budget bar (§1), and the Class time total in the sidebar (§4) |
| "How the likely misconceptions are identified… who decides?" | The misconception label under each bar, tagged **AI suggested** or **Edited by you** (§1, §2) |
| "How will the system help them gauge and track their students' learning retention?" | The **Retention** section (§1), the **Retention tab** (§5) and automatic **Retention checks** (§6) |
| "How it would fit into… existing teaching routines" | **Send to TAs** for office hours (§3), and changes made in the deck the professor already uses (§4) |
| "Consider whether all instructors make their own slides" (shared or inherited decks) | Checkpoints and Start of lecture items are inserted as separate slides. The original slides are never changed. |
| "Whether this concept works for all classes… narrowing the scope" | Scoped to large, slide-based STEM lectures. Number-answer grouping ("500: halving once") fits STEM. |
| Q3 at 71% flagged while Q2 at 66% "on track" (contradiction we found) | The **Signal** rule (§1). Q3 is a participation problem, not an understanding problem. |

---

## 1. Post Lecture Metrics page (one page)

**Route:** `/lectures/lecture-9`, with `?section=a|b` (Section A by default).
**Remove** the "Choose a session" step: the Library's "Post Lecture Metrics" button goes straight here, and sections switch from a dropdown in the header.
*Why:* it saves a click, and switching sections in place is how real dashboards handle filters.

**Remove** the Content, Lecture and Students tabs, the slide-thumbnail grid, "Topics that need more explanation", "Question check", "On track", "What stands out", the 8-column "Question by question" table, "Across the term", the full timeline, "Possible reasons", the two Students histograms and "Not sure across the term".
*Why:* the old page was dense and text-heavy. Most of it didn't lead to a decision, which is exactly the TA's criticism. Per-question detail moves to the slide detail view (§2).

### 1.1 Header

- "← All lectures" link
- H1 "Lecture 9: Binary Search"
- Metadata line: `Nov 11, 9:30 AM` and `52 students signed in`, separated by spacing, not "·"
- Right side: **Section** dropdown (Section A / Section B) and **Send to TAs** (secondary button, opens §3)

*Why Send to TAs sits in the header:* it summarizes the whole session, not one question.

### 1.2 Summary

Three labeled stat boxes:

| Label | Formula | Section A | Section B |
|---|---|---|---|
| Answered | Σ answered ÷ (questions × signed in) | 83% | 92% |
| Correct | Σ correct ÷ Σ answered | 57% | 71% |
| Time on questions | Total time questions were open, from the session log | 4.5 min | 4 min |

*Why:* this is a quick read on the whole session, the same pattern Canvas quiz statistics and iClicker session reports put at the top. Keep them small; no giant "hero" numbers.

### 1.3 Questions

**Column headers:** Question · Answers · Correct · For Lecture 10. These are four columns; don't print the "·". One row per checkpoint (Q1–Q3). Start of lecture items are **not** listed here; they appear under Retention.

**Each row:**

- **Question cell**
  - "Q1" in bold, followed by a "Slide 6" link that opens slide detail (§2)
  - The topic name on the next line
  - The signal line: "● 48 of 52 answered". For a **weak** signal, use a hollow "○" and amber text: "○ 31 of 52 answered".
- **Answers cell:** one horizontal stacked bar, 24 px tall.
  - Correct answer: green `#15803D`, white text
  - Most common wrong answer: amber `#B45309`, white text
  - Other wrong answers: `#D1D5DB`
  - Not sure: `#E5E7EB`
  - Print a label inside a segment only if it is at least 10% of the width. Every segment gets a tooltip: "C 500,000: 20 students".
  - Under the bar, the misconception line: "C: halving once" plus a small tag, either **AI suggested** or **Edited by you**.
- **Correct cell:** the % in bold, with a tooltip "18 of 48". Grey it out when the signal is weak.
- **For Lecture 10 cell:** a segmented control with three options, **Recap 3m**, **Re-ask 1m** and **None**. The selected option is filled dark (`#1F2937`) with white text.

Under the rows, in small muted text: "Choices apply to Lecture 10 in both sections."

**Signal rule** (one rule, used everywhere a result appears):

| Signal | Rule | Display |
|---|---|---|
| Clear | answered ÷ signed in ≥ 85% | "●", normal |
| Partial | 70–84% | "●", normal (no special styling yet) |
| Weak | < 70% | "○" in amber; Correct % greyed out |

**Default For Lecture 10 choice** (pre-filled by the system; the professor can change it):
- Weak signal → **Re-ask**
- Clear or Partial signal with correct < 50% → **Recap**
- Otherwise → **None**

With Section A's data this gives Q1 Recap, Q2 None and Q3 Re-ask. The defaults are always computed from Section A (the first section), and the choices are shared across sections.

**Why:**
- The bars show the data the way iClicker and Canvas do (answer distribution per question), which is familiar to professors.
- The For Lecture 10 column turns every result into a decision, which answers the TA.
- The signal marker fixes the Q2/Q3 contradiction, because Q3's real issue is that 21 of 52 didn't answer.
- The misconception tag answers "who decides": the AI drafts the label when it generates questions, and the professor approves or edits it before class.

### 1.4 Next lecture

- **Budget bar:** "N of 5 min used". It is green while within budget, and turns amber when over (e.g. "7 of 5 min used", with the text in amber and bold).
- **Item list:** one row per question not set to None, plus the automatic Retention check (§6), which is always listed last.
  - Columns: kind (bold "Recap" or "Re-ask"), name, description in muted text, minutes.
  - Descriptions:
    - Recap: "Re-show the source slide, then re-ask with new numbers"
    - Re-ask: "Re-ask with new numbers"
    - Retention check: "Retention check, last asked in Lecture 7"
- **Open Lecture 10** (the page's one primary button, right-aligned under the list) navigates to `/deck/lecture-10?from=lecture-9` (§4).

With the defaults, the list is Recap Q1 (3), Re-ask Q3 (1), Re-ask "Lists and indexing" retention check (1), which is **5 of 5 min used**.

*Why:* the TA asked how reteaching at the start of the next lecture would work in practice and how class time is affected. The professor decides **what** to bring back while the results are fresh, sees the time cost immediately, and then finishes planning in the deck.

### 1.5 Retention

- Heading "Retention"
- Topic name "Dropping constants"
- Two vertical bars with % labels above and lecture labels below: L8 41% (grey) and L9 75% (green). This shows the result of this lecture's Start of lecture Recap compared with when the topic was first taught.
- Link "See all topics" → Library, Retention tab (§5)

*Why:* it shows retention right where the professor makes decisions, and proves the recap loop works.

### 1.6 Students

- Heading "Students"
- A large number (Section A: 4, Section B: 2) with "may want a check-in" underneath
- Link "View list" → `/lectures/lecture-9/students?section=a`. This keeps the existing table (Student ID, Answered, Correct, Not sure, Past 3 lectures) and the "What students were told" panel.
- In that table, make "Past 3 lectures" plain regular-weight text ("Listed 3 of 3 times"), not bold orange.

*Why:* it keeps the D1 help-seeking follow-up without taking space on the main page.

---

## 2. Slide detail (click "Slide 6" or a question row)

Keep the existing slide detail view, and fix it:

- **Title:** use the topic name in its proper case, "Binary search: why it's fast". The current view shows lowercase "why it's fast (6)".
  *Why:* it's a visible polish bug.
- **Show the question text** above the results, e.g. "Binary search on a sorted list of 1,000,000 items. About how many comparisons in the worst case?"
  *Why:* the professor can't interpret results without seeing what was asked.
- **Answer list with counts:** keep it, using the same colors as §1.3, "N students" counts, and "✓ Correct" in its own column.
- **Misconception line** with the **AI suggested / Edited by you** tag, plus an **Edit label** link.
  *Why:* the professor stays in control of the labels after class too.
- **Choice check:** when any choice got 0 answers, show the line "No one chose D. Consider replacing it." This is the only place this note appears.
  *Why:* it supports the TA's question about whether wrong answers are designed to catch misconceptions, without cluttering the main page.
- **Mark for revision note:** keep it. After saving, show "✓ Note saved."
- **The same For Lecture 10 segmented control as on the main page**, kept in sync with it.
- **Fix the orange border on slide 5:** right now it has no label. Either label it as Q1's second source slide or remove the border.

---

## 3. Send to TAs popup

Opens from the header button. It works like a modal dialog, without the browser's built-in `alert`.

- **Title:** "Email your TAs"
- **To:** a chip, "CS 1301 TAs (5)"
- **Subject** (editable): "Office hours this week: Lecture 9, binary search"
- **Body** (editable, generated from the page data for the selected section):

  ```
  Hi all,

  Here's what to watch for in office hours after today's Lecture 9 checkpoints (Section A, 52 students).

  1. Halving once, not repeatedly
  20 of 48 chose 500,000 on Q1. 8 typed 500 on Q2.
  If you hear: "it takes n/2 comparisons"
  Try: trace 1,000,000 → 1 together and count the halvings (about 20).

  2. The call stack uses no memory
  6 of 31 chose "iterative" on Q3. Only 31 of 52 answered, so it may be more common than it looks.
  Ask about recursion even if students don't bring it up.
  Try: draw the call stack for bsearch on 8 items.

  On track: worked example, 33 of 50 correct.

  I'm recapping halving and re-asking the recursion question at the start of Lecture 10 on Friday.

  Thanks,
  Amanda
  ```

- **How the body is generated:**
  - One numbered item per misconception, grouped by label, so "halving once" combines Q1's choice C and Q2's typed 500.
  - Each item gets a muted data line, an "If you hear" line (the wrong answer phrased the way a student would say it) and a one-line "Try" tip. All of these are seeded for the demo.
  - A weak-signal question gets "Ask about … even if students don't bring it up" in place of "If you hear".
  - Questions set to None and on track get one "On track" line.
  - The closing sentence comes from the Next lecture items. Leave it out if there are none.
- **Checkbox** (unchecked by default): "Include the 4 students who may want a check-in", with the small text "Students were told only you see their answers. Checking this updates what students are told."
  - If checked, append the student IDs to the body, and add "Your TAs may see a list of students who may want a check-in." to the "What students were told" panel.
- **Buttons:** Cancel, Copy (copies the subject and body to the clipboard), and **Send** (primary). Send closes the popup, and the header button then reads "Sent to 5 TAs" with the time.

*Why:* large intro STEM courses reteach a lot through TAs and office hours, so this fits how courses actually run. It gives TAs targeted, useful information instead of more logistics, which was a D1 pain point. The checkbox keeps privacy consistent with what students were told.

---

## 4. "Open Lecture 10" → Lecture 10 deck at question generation

**Route:** `/deck/lecture-10?from=lecture-9`. It opens the Slides clone for Lecture 10 with the Lecture Checks sidebar **already open on the question-generation step**. It **replaces** the current "Recap recommendations" card, which ignores what was chosen on Post Lecture Metrics.

**Sidebar, top to bottom:**

1. **Start of lecture** (small text after the heading: "from past lectures"). There is one row per Next lecture item, each with a checkbox (checked), the bold kind, the topic name, a muted description and the minutes:
   - **Recap** Binary search: why it's fast. "Re-show slide 6, then re-ask with new numbers", 3 min. It has an inline question preview: "Binary search on a sorted list of 4,000,000 items. About how many comparisons in the worst case?" A 22 ✓, B 2,000, C 2,000,000, D 4,000,000. Link: Review.
   - **Re-ask** Recursive vs iterative. "31 of 52 answered last time", 1 min. Link: Review.
   - **Re-ask** Lists and indexing. "Retention check, last asked in Lecture 7", 1 min. Links: Review, **Swap** (replaces it with the next due topic, §6).
2. **Slides to write questions from:** the existing checkboxes for Lecture 10. Selection sort (5) ✓, Insertion sort (6) ✓, Merge sort: the idea (8) ✓, What sorting gives you (3) ☐.
3. **Class time:** "about 8 min", with a bar and the muted line "Start of lecture 5 min, 3 new checkpoints about 3 min". It updates live as boxes are checked or unchecked.
4. **Generate questions** (primary button), with the note "You review every question before anything is added to your deck."

**After Generate:** the existing review list shows the Start of lecture items first, then the new drafts. **Approve all and insert** puts the Start of lecture slides right after the title slide, labeled **R1, R2, R3**, and puts each new checkpoint right after its source slide (Q1, Q2, …). If the deck is opened from the Library instead, it shows the same Start of lecture block from the shared state (§7).

*Why:* the professor already plans in the deck, so planning finishes there. Post Lecture Metrics decides what comes back, and the deck decides where it goes and the total class time. This answers the TA's "how would the system support that in a realistic way?" and the class-time concern, without a separate planning screen. Inserting separate slides means shared or inherited decks are never changed.

---

## 5. Retention tab (Library)

**Where:** the Library page. When a single class is selected, show two tabs above the content: **Lectures** (the existing table) and **Retention**. Hide the Retention tab when "All classes" is selected.

**Layout** (see `mockups/retention.html`):

- **Header:** class name, plus a filter dropdown on the right (All topics / Due for a check)
- **Table:**
  - Rows are topics (named by source slide title).
  - Columns are taught lectures (L6–L10), each with its date in small text, plus a final **Next check** column.
- **Cells** show % correct each time the topic was asked:
  - 75%+ → green-soft background, green text
  - 50–74% → amber-soft background, amber text
  - under 50% → solid amber with white text
  - weak signal → grey "?" (tooltip "31 of 52 answered")
  - planned → dashed border with "Recap" or "Re-ask"
- **Clicking a cell** opens that lecture's Post Lecture Metrics, scrolled to the question.
- **Legend** under the table: "75%+ remembered", "50–74% partly", "under 50% needs work", "? too few answers", "Re-ask planned".

*Why:* the TA asked directly how the system tracks retention. Retention spans lectures, so it belongs at the class level. The grid shows at a glance whether a weak topic recovered after a Recap or Re-ask (Dropping constants 41% → 75%).

---

## 6. Automatic Retention check at the start of each lecture

- **Every deck gets one Retention check** in its Start of lecture block, picked automatically. It is default-on, **not mandatory**: the professor can uncheck it or Swap it.
- **Selection rule:**
  1. Consider topics last asked at least 7 days before the lecture date that aren't already planned.
  2. Pick the one with the lowest most recent score.
  3. Break ties by the longest time since it was last asked.
- **The question is re-asked with new numbers**, not graded, and takes ~1 min.
- **Swap** picks the next topic by the same rule.
- **Results feed the Retention tab automatically.**

For Lecture 10 (Nov 13), both "Lists and indexing" (81%, last asked Nov 6) and "Linear search" (82%, Nov 6) qualify. Lists and indexing has the lower score, so it's chosen. Linear search goes to Lecture 11.

*Why:* spacing retrieval practice over time is a well-supported way to improve long-term retention (see the sources at the end). Making it default-on rather than mandatory respects D2 requirement 4 ("fits into the existing lecture") and the TA's warning about features that assume a particular way of teaching. It also keeps the Retention grid filling in with no extra work from the professor.

---

## 7. Shared state

Keep one client-side store, e.g. a React context persisted to `sessionStorage`, holding:

- For Lecture 10 choices per question (shared across sections)
- The Next lecture items (derived from the choices plus the Retention check, including Swap and uncheck results)
- Whether Send to TAs was sent, and when
- Revision notes, edited misconception labels and inserted slides

Post Lecture Metrics, slide detail, the Lecture 10 sidebar and the Retention tab all read from this store.

*Why:* right now "Add to Lecture 10 recap" and Undo on the results page don't affect Lecture 10's sidebar, and the same topic has two names. A tester would notice both.

---

## 8. Data fixes (things a TA could catch)

| Fix | Why |
|---|---|
| Apply the Signal rule everywhere (§1.3) | Fixes Q3 (71%) being flagged while Q2 (66%) is "on track" |
| Delete "12 students pressed Not sure" or make it agree with the per-question Not sure counts | 12 students "at least once" vs 6 Not sure answers in total reads as a contradiction |
| Add Lectures 6–8 to the CS 1301 library as **Taught** (Section 10) | Retention data references lectures that didn't exist in the Library |
| Add the Lecture 8 → Lecture 9 Dropping constants result | It's the evidence that the recap loop works |
| Use topic names = source slide titles everywhere | "Why binary search is fast" vs "Why it's fast (6)" vs "Binary search halving" were three names for one topic |
| Give Section B the full page with real data (Section 10) | The current Section B page is a half-built stub that evaluators will click |
| Fix the checkpoint slide footers (Q1 shows "7", Q2 shows none) | Numbering is inconsistent with the slide strip |

---

## 9. Other page fixes

| Page | Fix | Why |
|---|---|---|
| Library | Make Status more specific: "Taught, 2 sections", "Ready, 3 checkpoints", "Not prepared" | More information at a glance; still no "·" |
| Library | "All classes" count becomes 9 decks after adding L6–L8 | The numbers must agree |
| Upload dialog | Remove "PREVIEW" and "Preview only. No files will be selected or uploaded." | It breaks the real-product feel. Keep PowerPoint/PDF upload (supports inherited decks). |
| Sessions page | Remove it; the section dropdown replaces it (§1) | Saves a click |
| `/deck/lecture-9/present` | Make sure the in-class task has a working presenter route. It currently redirects to Post Lecture Metrics. Either allow re-running Lecture 9 for the demo, or present Lecture 10 after its questions are approved. | Task 2's starting link must work for testers |

---

## 10. Seed data (use exactly these numbers)

**CS 1301 lectures** (Library, newest first)

| Lecture | Date | Status |
|---|---|---|
| Lecture 10: Sorting Basics | Fri Nov 13 | Not prepared, then Ready after Approve |
| Lecture 9: Binary Search | Wed Nov 11 | Taught, 2 sections |
| Lecture 8: Big-O Notation | Mon Nov 9 | Taught, 2 sections |
| Lecture 7: Linear Search | Fri Nov 6 | Taught, 2 sections |
| Lecture 6: Lists and Indexing | Wed Nov 4 | Taught, 2 sections |

**Lecture 9, Section A** (Nov 11, 9:30 AM, 52 signed in, time on questions 4.5 min, 4 may want a check-in)

| Q | Slide | Topic | Answer bar (count) | Answered | Correct | Misconception (tag) | Default |
|---|---|---|---|---|---|---|---|
| Q1 | 6 | Binary search: why it's fast | A 20 ✓: 18, B 1,000: 4, C 500,000: 20, D 1,000,000: 2, Not sure: 4 | 48 | 18 (38%) | C: halving once (AI suggested) | Recap |
| Q2 | 7 | Worked example | 10 ✓: 33, 500: 8, 1,000: 4, Other: 3, Not sure: 2 | 50 | 33 (66%) | 500: halving once (AI suggested) | None |
| Q3 | 13 | Recursive vs iterative | A Recursive ✓: 22, B Iterative: 6, C Same: 3, D: 0 | 31 | 22 (71%), weak | B: stack uses no memory (Edited by you) | Re-ask |

Summary: Answered 129 of 156 = 83%. Correct 73 of 129 = 57%.

**Lecture 9, Section B** (Nov 11, 2:00 PM, 48 signed in, time on questions 4 min, 2 may want a check-in)

| Q | Answer bar (count) | Answered | Correct |
|---|---|---|---|
| Q1 | A ✓: 29, B: 3, C: 10, D: 1, Not sure: 3 | 46 | 29 (63%) |
| Q2 | 10 ✓: 35, 500: 5, 1,000: 2, Other: 1, Not sure: 2 | 45 | 35 (78%) |
| Q3 | A ✓: 30, B: 8, C: 3, D: 1 | 42 | 30 (71%) |

Summary: Answered 133 of 144 = 92%. Correct 94 of 133 = 71%.

**Retention grid (CS 1301)**

| Topic | L6 Nov 4 | L7 Nov 6 | L8 Nov 9 | L9 Nov 11 | L10 Nov 13 | Next check |
|---|---|---|---|---|---|---|
| Lists and indexing | 58% | 81% | | | Re-ask (planned) | Lecture 10 |
| Linear search | | 82% | | | | Lecture 11 |
| Dropping constants | | | 41% | 75% | | Nov 25 |
| Binary search: why it's fast | | | | 38% | Recap (planned) | Lecture 10 |
| Recursive vs iterative | | | | ? (31 of 52) | Re-ask (planned) | Lecture 10 |

**Start of lecture questions for Lecture 10**

- **R1 Recap, Binary search: why it's fast:** "Binary search on a sorted list of 4,000,000 items. About how many comparisons in the worst case?"
  - A 22 ✓
  - B 2,000 (takes the square root)
  - C 2,000,000 (halving once)
  - D 4,000,000 (treats it like linear search)
- **R2 Re-ask, Recursive vs iterative:** "For a sorted list of 1,000,000 items, which version of binary search keeps more data in memory while it runs?"
  - A Recursive ✓
  - B Iterative (stack uses no memory)
  - C They use the same (doesn't count the call stack)
  - D Neither uses extra memory (stack uses no memory). This replaces the D that no one chose.
- **R3 Re-ask, Lists and indexing (Retention check):** "my_list = [4, 8, 15, 16, 23]. What is my_list[3]?"
  - A 15 (counts from 1)
  - B 16 ✓
  - C 23 (last item)
  - D Error

**TAs:** CS 1301 TAs (5). **Professor:** Dr. Amanda Smith.

---

## 11. Acceptance checklist

**Post Lecture Metrics**
- [ ] The Library's "Post Lecture Metrics" button opens the one-page view directly, with Section A selected.
- [ ] The page has exactly these sections, each with a heading: Summary, Questions, Next lecture, Retention, Students.
- [ ] There are no "·" separators anywhere in the redesigned pages.
- [ ] The Section dropdown switches all numbers. The For Lecture 10 choices stay the same across sections.
- [ ] Q3 shows "○ 31 of 52 answered" in amber, with its % greyed out. The defaults are Q1 Recap, Q2 None, Q3 Re-ask.
- [ ] Changing a choice updates the Next lecture list and the bar. Going over 5 min turns them amber.
- [ ] Every misconception line has an AI suggested or Edited by you tag.

**Lecture 10 and slide detail**
- [ ] Open Lecture 10 lands on the deck with the sidebar on question generation. The Start of lecture block matches the Next lecture list exactly, and the Class time total updates live.
- [ ] Approve all inserts R1–R3 after the title slide and the new checkpoints after their source slides.
- [ ] Slide detail shows the question text, uses proper-case titles, has a working Edit label link, shows "No one chose D…" only where it applies, and shows "✓ Note saved."

**Send to TAs**
- [ ] The popup is generated from the selected section's data. The body is editable. Copy works. Send changes the header button to "Sent to 5 TAs".
- [ ] The student checkbox is off by default. Checking it updates "What students were told".

**Retention**
- [ ] The Retention tab appears for a single class, matches the seed grid, and each cell links to the right question.
- [ ] Swap on the Retention check picks Linear search.

**Data and other pages**
- [ ] Choices, notes, sends and insertions persist across pages within the session.
- [ ] All the data fixes in §8 and the page fixes in §9 are done.
- [ ] The numbers match §10 on every screen.

---

## Sources behind the design choices

- iClicker Cloud and Canvas quiz statistics both present results as per-question answer distributions with a short session summary at the top. That's the pattern §1 follows.
- On spaced retrieval practice (§6), see Carpenter, Pan and Butler (2022), "The science of effective learning with spacing and retrieval practice," *Nature Reviews Psychology*. For a mixed result across nine intro STEM courses, see *International Journal of STEM Education* (2024), doi:10.1186/s40594-024-00468-5. That mixed result is why §6 is default-on rather than mandatory.
