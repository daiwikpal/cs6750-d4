# PLAN.md: Lecture Checkpoints, final prototype (D4)

You are building the final interactive prototype for a Georgia Tech CS 6750 (HCI) team project. The team is X-Ray Binaries: Priya Annapureddy, Daiwik Pal, Timi Omoteso and Sanjana Arisetti. The course is taught by Dr. Lynn Dombrowski.

The prototype is a **Next.js web app**. It replaces a clickable PowerPoint prototype (v5). TAs, the professor, usability-test participants and outside UX experts will all use it through a **public link**.

Read this whole file before writing code. The most important rules:

1. **Match the v5 slides prototype** in layout, wording, data and look. **Only change what is listed in Section 6.** If something isn't listed there, copy it from v5.
2. **Cover every important flow and every error state** so a TA can't ask "but what happens if…?". **Skip mundane parts** such as login, accounts and settings.
3. **Make it look like the slides and like Google Slides, not like an AI-generated web app.** See Section 8 and its banned list.
4. **It must behave like the real product.** There is no demo menu, no "flow" picker, no prototype control panel and no narration. A tester moves through it the way Dr. Smith would: open the deck in Google Slides, open the extension, present, end the lecture, open the summary, open the next lecture's deck. Anything that has to "happen" for the demo (classmates answering, a dropped connection) happens on its own, as described in Section 2.

---

## 1. What the product is

**Lecture Checkpoints** turns a professor's own lecture slides into clicker questions, and sends wrong answers back to the slide that caused them.

There are three parts:

- **A Google Slides extension (professor).** It drafts checkpoint questions from selected slides, lets the professor review them, and inserts each one right after its source slides. In class it runs inside presenter view. After class it shows a summary.
- **A physical student clicker.** It has A–D keys, a number pad, Clear, Send and Not sure. It has no internet and no apps. Students sign in with their student ID.
- **The classroom display.** This is the normal projected slide. Results appear there only if the professor chooses to show them.

The core loop, which is new in D4 and makes the design different from Kahoot or iClicker:

> **Before class**, questions are drafted from the professor's slides, reviewed and inserted.
> **In class**, wrong answers point back to the source slide, and the professor can revisit it with one press.
> **After class**, results show up on the slides themselves, and weak slides become a **recap at the start of the next lecture**.
> **At the next lecture**, the recap re-asks the question and the summary shows **then vs. now**.

### Scope (stated in the extension, see change T1)

Designed for **large, slide-based STEM lectures** (about 100+ students). The demo lecture is "Lecture 9: Binary Search" in an intro CS course with 52 clickers signed in. (52 keeps the numbers readable; the real target is classes with 200+ students.)

### Why it exists (research context from D1–D3)

You don't need to cite this in the UI. Use it to make good judgement calls.

- **D1 (problem framing):** Students disengage from large lectures in predictable ways. Disengagement gets worse toward the back of the room, phones and laptops pull attention away, participation is concentrated in a few front-row students, and silence after "any questions?" can't be read as understanding. Existing engagement checks (name cards, Canvas check-ins) cost TAs time and can be faked by absent students. Asking for help feels like "failing." Active learning works: a meta-analysis of 225 STEM courses found exam scores rose about 0.47 SD and failure rates fell from 33.8% to 21.8% (Freeman et al., 2014).
  - User requirement 2: students need a way to tell whether they can actually *apply* what they learned.
  - User requirement 4: instructors need a trustworthy signal of learning that doesn't add TA work.
- **D2 (ideation):** The team chose the clicker plus quiz generator. Requirements:
  1. Low-stakes, accessible participation
  2. A reliable, low-effort engagement signal that is hard to game
  3. A welcoming classroom
  4. Fits into the existing lecture, with no added distraction or workload

  The clicker is low-tech on purpose (no internet, no notifications) so answering never means taking out a phone. TA feedback on D2: the features looked too much like Kahoot and the slide integration was unclear. The team responded by building into the slides and linking each question to its source slide. The icebreaker idea was later removed.
- **D3 (low-fi prototype plus self-evaluations):** The PowerPoint prototype had three flows. The team ran two cognitive walkthroughs and two heuristic evaluations. Findings and TA feedback are in Section 6.

### Personas (use their names in sample data; no other invented names)

- **Dr. Amanda Smith.** Professor, researcher, never formally trained to teach. Teaches a 220-student undergrad lecture. Little prep time, wary of AI in her course, scans the room for confused faces. She is the professor in every flow.
- **Maya.** Student. Tries to work things out alone before asking for help, and won't ask a "basic" question out loud. Her clicker ID is **903412345**.

Students are only ever shown by 9-digit ID. Never invent names like "John Doe" or "Sarah Johnson."

---

## 2. Tech and build rules

- **Next.js (App Router) + TypeScript.** No backend, no database, no real AI calls, no Google APIs. All data is seeded in `/data/*.ts` and all behaviour is client-side state.
- Keep state in one place, for example a React context or reducer per flow with a small typed state machine. Every screen must be reachable and every button must work.
- **Styling:** plain CSS modules, or Tailwind **only with a custom theme** built from the tokens in Section 8. Don't use Tailwind's default palette, shadcn/ui default styling, Material UI or any other component kit look. Write simple components by hand.
- **Icons:** almost none. Where one is needed (menu caret, arrow, check mark), use a text glyph (→ ✓ ▾) or one small inline SVG. No icon libraries sprinkled through the UI.
- **Motion:** none, apart from instant state changes and at most a 120 ms ease-out fade for panels. No bounce, spring, confetti, shimmer or skeleton loaders. The "drafting questions" step shows "2 of 3 ready" counting up, as in v5.
- **Target:** desktop browser at 1440×900, working down to 1280×800. Mobile isn't required. Show a "Please open on a laptop or desktop" message below 1024 px.
- **Deploy:** Vercel, as a public link with no login. Add `README.md` with run and deploy steps.
- **Accessibility:** all controls work by keyboard with visible focus rings. Color is never the only signal (correct answers also get ✓ and the word "Correct" where space allows; warnings also have text). Text contrast meets WCAG AA. Clicker keys are at least 44×44 px.
- **Reference images:** the team's v5 slide images are in the Google Drive folder `Lecture-Checkpoints-v5-slide-images` (`slide-01.png` … `slide-29.png`). If they've been copied into `/reference`, match them closely. Slide numbers in this plan refer to those images.

### Navigation and routes (one product, no demo menu)

The app opens on a Google Slides home screen and everything else is reached the way it would be in the real product. The URLs also serve as **starting links for the three evaluation tasks**, so someone can begin Task 2 or 3 without doing the earlier ones.

| Route | What it is | How you get there in the product |
|---|---|---|
| `/` | Google Slides home: the list of recent presentations | Opening the link; the "Slides" home link in the title bar |
| `/deck/lecture-9` | Lecture 9 deck in the Slides clone. **Task 1 starts here.** | Click "Lecture 9: Binary Search" on the home list |
| `/deck/lecture-9/present` | Presenter view (left) plus Maya's clicker (right). **Task 2 starts here.** | "Slideshow ▾ → Presenter view" in the deck, or "Start presenting" in the extension |
| `/deck/lecture-9/summary` | After-class summary (Content / Lecture / Students). **Task 3 starts here.** | "Open class summary" after ending the lecture, or "Class summaries → Lecture 9" in the extension sidebar |
| `/deck/lecture-10` | Lecture 10 deck, with the recap waiting in the extension | Click "Lecture 10: Sorting Basics" on the home list, or "Open Lecture 10" after adding a recap |
| `/deck/lecture-8` | Lecture 8 deck (already taught) | Home list. The extension only shows "Taught November 6 · 1 slide flagged for the Lecture 9 recap." |

**Opening a task's URL directly** loads the state as if the earlier tasks were already done. For example, `/present` starts with the recap and three checkpoints already in the deck, and `/summary` starts with the scripted class results. **Reloading a page** starts that page fresh. That's how evaluators redo a task, so no reset button is needed.

### No prototype controls: scripted events happen on their own

There are no demo controls, no flow pills, and no step captions like v5's "6 Private results point to a common wrong answer," which would also give away tasks during think-alouds. The only thing on screen is the product (plus the "Professor view" / "Student clicker" labels in class, which v5 had). Things a real classroom would supply happen automatically, Wizard-of-Oz style:

- **Classmates' answers.** When responses open, the other 51 clickers' answers arrive on their own over about 10 seconds, following the scripts in Section 5. They stop at the scripted final counts. If the professor closes early, the counts freeze where they are.
- **Only one clicker is shown:** Maya's (ID 903412345). It starts signed out.
- **Encouragement message.** It appears on Maya's clicker when she **didn't answer the previous checkpoint** (any checkpoint). The professor panel shows "Encouragement is on · N clickers that skipped the last question…" on any question that follows one with non-answers.
- **Lost connection.** This happens once, scripted: the first answer Maya sends on **Checkpoint 3** fails with "No signal". Any key press retries and succeeds.
- **Clickers not connected.** During **Checkpoint 3**, the professor panel shows "2 clickers not connected".
- **Answer after close, sign out, ID errors:** these happen naturally from what the tester does.

Also list these triggers in `README.md` under **"How to see each state"** so the team can write the evaluation instruction sheet. **Never show these triggers in the UI.**

---

## 3. The three evaluation tasks

The expert evaluation packet uses three scenario tasks, one per D3 flow (before, during and after class). Each must work from start to finish with no dead ends, and from its starting URL as well as by continuing from the previous task:

1. **Before class (Dr. Smith):** Open the extension, approve the recap from last lecture, generate questions for the ticked slides, review every draft (fix one answer, read the misconception labels), approve and insert, and confirm the deck is ready.
2. **In class (Dr. Smith + Maya):** Sign Maya's clicker in, run Checkpoint 1, read the results correctly, reveal them or not, revisit the source slide and resume, run the number question, and end the lecture. Along the way, the student-side states (change answer, Not sure, number entry, lost connection, encouragement, sign out) can all be reached by using the clicker normally (see Section 2).
3. **After class (Dr. Smith):** Find which topic was hardest and why, add it to the next lecture's recap, leave a revision note, read the Lecture tab's takeaway, check the then-vs-now result of today's recap, see which students may want a check-in, and open Lecture 10 to see the recap waiting.

---

## 4. Screen-by-screen spec

Unless a change from Section 6 applies, **copy the v5 wording exactly**. Quoted strings below are the copy to use.

### 4.0 Slides home `/` (replaces v5's "Demo" slide 1)

A simplified Google Slides home in **list view** (not a thumbnail card grid):

- Top bar: a plain square glyph and the word "Slides" (don't copy Google's logo), and a greyed-out search field.
- Heading "Recent presentations". Columns: Name · Owned by · Last opened.
- Rows:
  - "Lecture 10: Sorting Basics" · me · Nov 12
  - "Lecture 9: Binary Search" · me · Nov 11
  - "Lecture 8: Searching and Big-O" · me · Nov 6
- Each row is a full-width clickable row with a hover background of `--surface`.

The v5 start slide's job (explaining the three flows) moves into the evaluation packet's one-page outline, not the UI.

### 4.1 Google Slides clone (shared by Before class, revision screens and Next lecture)

This is a simplified Google Slides, close enough that a professor recognises it at a glance. It is not pixel-perfect.

- **Title bar** (white, 1 px bottom border):
  - At the left, a small "Slides" home link (the square glyph) back to `/`.
  - Doc title "Lecture 9: Binary Search" in 18 px, then a menu row: File · Edit · View · Insert · Slide · Extensions. Only **Extensions** works: it opens a dropdown with "Lecture Checkpoints ▸ Open". Every other menu item opens a small dropdown with greyed-out items, so clicks don't look broken.
  - At the right, a **Slideshow ▾** button (as in Google Slides). Its dropdown has "Presenter view" (goes to `/present`) and a greyed "Start from beginning".
- **Thin toolbar row** (grey, 36 px) with a few greyed-out glyph buttons (undo, redo, zoom %). Purely visual.
- **Filmstrip** (left, about 180 px): numbered slide thumbnails (number to the left, 16:9 box with the slide title in 10 px). It scrolls. The selected slide has a 2 px teal border with a `#CCFBF1` fill, as in v5. Inserted checkpoint slides show "Q1", "Q2"… in place of a number, with a small "NEW" tag right after insertion. Recap slides show "R1".
- **Canvas** (center): a 16:9 white slide with a 1 px border on a `#F3F4F6` background. Slide content is title plus bullets in Arial, as in v5.
- **Extension sidebar** (right, 360 px, 1 px left border): header "Checkpoint" (v5 naming; keep it) with a close ×. Closed by default; opened from Extensions.
  - The first time it opens, a single muted line under the header states the scope (T1): **"Built for large, slide-based lectures. Works with any deck you present, including shared ones."**
  - Once a class has been taught, a **"Class summaries"** link at the bottom of the sidebar lists "Lecture 9 · November 11 → Open summary".

**Lecture 9 deck** (30 slides). Titles 10–27 come from v5 slide 24. Use plausible titles for 1–9 and 28–30. Slides with full bullet content:

- 1 "Lecture 9: Binary Search" (title slide)
- 11 "Halving the search space": "Sorted list, target 37" / "Compare with the middle" / "Discard the half that can't hold it"
- 12 "Binary search: why it's fast": "Check the middle item" / "Throw away the half that can't hold the target" / "Repeat on what is left" / "Worst case: about log2(n) comparisons"
- 17 "Worked example"
- 27 "Recursive vs iterative"
- 30 "Summary": "Binary search halves the list on every comparison."

All other slides are title-only.

### 4.2 Before class `/deck/lecture-9`

**Step 0, opening (new).** The deck opens on slide 12 with the sidebar closed. Dr. Smith opens Extensions → Lecture Checkpoints. The sidebar opens with two sections, in this order:

**A. "From last lecture" (new: the recap loop).** Shown as a bordered box above the generator:

- "Lecture 8: 1 slide flagged for recap"
- "Dropping constants (Lecture 8, slide 22)"
- "Last time: 20 of 49 correct. Most chose C, O(3n + 5): keeps the constants."
- "Recap question, re-asked with new numbers so students can't just remember the answer:"
- Preview: "An algorithm takes 7n + 2 steps. What is its Big-O?" A O(1) · B O(n) ✓ · C O(7n + 2) · D O(n²)
- "~1 min · Goes after your title slide"
- Buttons: **Approve recap** (primary) · **Review** · **Skip this time** (text button)
- After approving, the box collapses to "✓ Recap approved. It will be inserted with your checkpoints." Skip collapses it to "Recap skipped. You can add it later from the summary."

**B. "Slides to write questions from"** (v5 slide 2). A checkbox list. The checkboxes must actually work (D3 found they didn't):

- ✓ Why it's fast (11, 12)
- ☐ Implementation (13)
- ✓ Worked example (17)
- ✓ Recursive vs iterative (27)

Help text (v5): "One question is drafted for each ticked group. Nothing is added to your deck until you review and approve."

Add one more line: **"Checkpoints are added as separate slides. Your original slides are not changed."** (This answers the TA's question about shared or inherited decks.)

Primary button: **Generate questions**. It is disabled with "Tick at least one group" if nothing is ticked.

- *Error state (new):* if "Implementation (13)" is ticked, generation returns 3 drafts plus a notice: "Couldn't draft a question from Implementation (13): the slide is mostly code with no explanation. Add speaker notes or pick another slide." with a [Dismiss] button. It shouldn't block the rest.

**Step 1, drafting** (v5 slide 3): "Drafting 3 questions from 4 slides" plus a counter "1 of 3 ready" → "2 of 3 ready" → "3 of 3 ready" over about 2 s total, then it moves on automatically. It also has a **Cancel** text button. (D3 found the drafting screen only advanced on click.)

**Step 2, review list** (v5 slide 4, reworked; see the review changes in Section 6):

- Header: "3 questions" plus a tag "AI drafts, review before use" in amber (`#FEF3C7` background, `#B45309` text). Keep that wording.
- Per row:
  - Collapsed: "Checkpoint 1 (11, 12)" · "Multiple choice" · "~1 min" · the first line of the question · an "Opened" marker (a hollow circle before the draft is opened, ✓ Opened after).
  - Clicking the row or **Review** expands it inline to show the full question, all choices with ✓ on the correct one, and the misconception label under each wrong choice (Section 6, change T6).
  - Row actions: **Review** (renamed from "Edit"; opens the edit panel) · **Approve** · **Remove** · **Regenerate**.
  - Approved rows show "✓ Approved". Removed rows collapse to "Removed · Undo".
  - Regenerate swaps in a pre-written alternate draft and resets that row to unopened.
- Footer:
  - Counter: **"1 of 3 reviewed"**. "Reviewed" means the draft was expanded or opened in Review.
  - Time total: **"3 checkpoints + 1 recap ≈ 4.5 min of class time"**
  - Primary button: **Approve all and insert**. Under it: "Each question goes right after its source slides. The recap goes after your title slide."
  - If some drafts are unopened when the professor presses Approve all, show an inline note under the button, not a modal: "2 drafts not opened yet. Insert anyway?" with [Insert anyway] [Go back]. Don't force her to open every draft.

**Step 3, review/edit panel** (v5 slide 5, renamed). The sidebar switches to "Review Checkpoint 1 (11, 12)", and the canvas jumps to the source slide (11) so the question sits next to it.

- Editable question text field.
- "Answers, with the correct one selected": radio to mark correct plus an editable text field for each choice.
- Under each **wrong** choice: an editable field "Misconception this choice catches:" pre-filled by the "AI" (see the data in Section 5).
- **Edit to make during testing:** choice B arrives as "100" with a small amber "Check this choice" note: "100 doesn't match a common mistake for this question." The professor changes it to 1,000. After saving, the row shows "Edited" and the panel shows "was 100" next to it (keep the v5 "was 100" highlight).
- If a wrong choice's misconception field is empty: a muted flag "No misconception attached. This choice may not tell you anything." It doesn't block saving.
- Optional field: **"Why (shown to the class when you reveal results)"**, pre-filled for Checkpoint 1 with: "Each comparison halves what is left: 1,000,000 → 500,000 → 250,000 … about 20 halvings."
- Buttons: **Cancel** · **Save changes**. Saving returns to the list with "✓ Opened" and "Edited" on that row.

**Step 4, inserted** (v5 slide 7):

- The filmstrip now shows R1 after slide 1, Q1 after 12, Q2 after 17, Q3 after 27, each with "NEW".
- The canvas shows the Q1 checkpoint slide ("CHECKPOINT 1", "Responses closed", question and four choices).
- The sidebar shows "4 slides inserted", then a list:
  - "Recap R1 · After Title"
  - "Checkpoint 1 (11, 12) · After Why it's fast"
  - "Checkpoint 2 (17) · After Worked example"
  - "Checkpoint 3 (27) · After Recursive vs iterative"
- Each list item is clickable and jumps the canvas there.
- Text: "Each question stays linked to its source slides, so results point back to them."
- **Undo insert** text button.
- **Remove all checkpoints** text button, with the note "Returns the deck to your original slides."

**Step 5, done (new; D3 found "Done" had no screen).** The sidebar shows:

- "Ready for class"
- "4 checkpoints · about 4.5 min · Lecture 9: Binary Search"
- "Clickers connect when you start presenting."
- Buttons: **Start presenting →** (goes to `/deck/lecture-9/present`) · **Back to slides**

### 4.3 In class `/deck/lecture-9/present`

Layout as in v5 slides 8–23. The left two-thirds is the **professor's presenter view**; the right third is the **student clicker**. Above each, a small grey label: "Professor view" / "Student clicker".

**Presenter view clone** (Google Slides presenter-view feel):

- Top strip: "Presenter view    Lecture 9: Binary Search", the slide counter "12 / 34", ◀ ▶ arrows, and an elapsed lecture timer "23:10".
- Left column, "What the class sees": the live slide as projected. Below it, when a checkpoint is up, "Source slide": a thumbnail plus "Why it's fast (12)" and "This question was written from this slide."
- Right column: the checkpoint panel (states below). When no checkpoint is up, it shows "Lecture in progress", the next checkpoint name, and "Clickers signed in 51 of 52".
- ◀ ▶ and the keyboard arrow keys move through slides. Arriving at a checkpoint slide shows it with **responses closed**. Moving past a checkpoint without opening it marks it "Not asked" (it shows that way after class).

**The clicker** (right column; Section 7 has the full spec) always shows the state for the currently viewed clicker ID.

**In-class sequence** (the happy path, following v5 slides 8–19):

1. **Sign in** (v5 slide 8). The clicker shows "Not signed in". Typing digits on the clicker keypad, or the computer keyboard while the clicker has focus, fills the ID. Send → "Signed in. Waiting for a question." The professor panel shows "Clickers signed in 51 of 52" → 52 of 52.
   - *Error:* an ID with fewer or more than 9 digits → "Student IDs are 9 digits. Press Clear to start again." An unknown ID (anything other than the two demo IDs and the seeded roster) → "ID not found for this class. Check the number and press Send."
2. **Recap R1** comes up first (new). The panel shows "Recap R1 · from Lecture 8 · ~1 min" with **Open responses**, plus a secondary **Skip this checkpoint** text button. Skipping moves on and marks R1 "Skipped".
   - If opened: same mechanics as Checkpoint 1. Results: 38 of 51 correct.
   - On close, the panel shows "Last time 20 of 49 (41%) · Today 38 of 51 (75%)".
3. **Checkpoint 1, closed** (v5 slide 9): "Responses are closed" · "52 clickers are signed in. Individual answers are never shown to the class." · **Open responses** · **Skip this checkpoint**.
4. **Open** (v5 slide 10): "Responses open" · "0 of 52 answered" · an elapsed timer for this question "0:00" counting up · the live results table · **Close responses**. Use the **same button style in every state** (D3 HE-4); only the label changes.
   - The clicker shows "Checkpoint 1 open · Press A, B, C or D. Not sure? Press Not sure."
5. **Answering** (v5 slides 11–12, 21, 22): Maya presses C → "C sent ✓ · You can change your answer until responses close." Pressing A → "Changed to A ✓ · Only your latest answer counts." Pressing Not sure → "Not sure sent ✓ · Counted as Not sure. You can still pick A, B, C or D."
   - Counts climb on their own as classmates' answers arrive (Section 2). They follow the script to 48 of 52.
   - When clickers drop (scripted during Checkpoint 3), the panel shows a quiet grey line: "2 clickers not connected". This is counted separately from "didn't answer". Q3's results read "31 of 52 answered · 19 didn't answer · 2 not connected".
6. **Close responses.** If fewer than 75% have answered, show an inline note first: "31 of 52 have answered. Close now?" [Close now] [Keep open].
7. **Private results** (v5 slide 13, **reworked layout; Section 6, change E1**):
   - "48 of 52 answered · 4 didn't answer · 0 not connected"
   - Results table: separate columns for **choice**, **answer text**, **bar**, **count**. Counts are written "18 students". The correct row is marked "✓ Correct" in its own column, **not** next to the answer value.
   - Callout (amber): "Most common answer is C (500,000), 20 students. Only 18 of 48 chose the correct answer, A. Likely misconception: halving once, not repeatedly."
   - "What next?" buttons: **Reveal results to class** · **Revisit source slides (11–12)** (primary) · **Move on** · **Reopen responses** (text button).
8. **Reveal** (v5 slide 14):
   - The class display shows totals only, the correct answer marked with ✓, and the "Why" line from before class.
   - The panel says "Results are on the classroom display · The class sees totals only, with the correct answer marked." with a **Hide results** button (new).
   - Maya's clicker: "Correct answer: A · Your answer: C".
9. **Revisit** (v5 slide 15, **fixed: goes to the first source slide**):
   - The class display jumps to **slide 11**. The panel shows "Revisiting slides 11–12 · Why you are here · 20 of 48 students answered 500,000. They may be halving the list only once."
   - Buttons: "Next source slide (12) →" · **Resume lecture**
   - Note: "Added to your after-class summary". (v5 said "slides that need more time"; that end-of-lecture screen is removed.)
   - Text: "Resuming skips Checkpoint 1, which is already answered."
   - The clicker shows "No question open · Listen for the next question."
10. **Checkpoint 2, number question** (v5 slides 16–19):
    - If Maya didn't answer Checkpoint 1, her clicker shows the encouragement message (v5 copy): "Give this one a try · No answer last time, and that is okay. Type a number, or press Not sure."
    - The panel shows "Encouragement is on · 4 clickers that skipped the last question are showing a short encouraging message. You are not shown which ones."
    - **A–D keys are disabled** (dimmed, `aria-disabled`) during number questions.
    - Typing "10" → "10 · Press Send to submit. Press Clear to start again." → Send → "10 sent ✓ · Type a new number and press Send to change it."
    - Results group by the value typed: "10 ✓ Correct · 33 students", "500 · 8", "1,000 · 4", "Other numbers · 3", "Not sure · 2", and the line "33 of 50 typed the correct number."
11. **Checkpoint 3** works the same as Checkpoint 1 with the Q3 script (31 answered, so low participation).
12. **End of lecture** (v5 slide 20, **replaced**): on slide 30 "Summary", the panel shows:
    - "Last slide of the lecture"
    - "4 checkpoints asked · 1 revisit" (3 if R1 was skipped)
    - **End lecture**
    - The v5 "Slides that need more time" list is **removed** (TA feedback); its content lives in the after-class Content tab.
    - Ending signs all clickers out (Section 7) and links to "Open after-class summary →".

**Student-side error states** (each must be triggerable during the in-class flow):

- **Connection lost** (v5 slide 23): "No signal · Not sent · No connection to the classroom. Press any key to try again." The next key press reconnects, then resends the last answer: "C sent ✓".
- **Answer after close:** "Responses are closed. Your last answer, C, was counted." If the student had no answer: "Responses are closed. No answer was recorded for this one."
- **Signed out at end of lecture:** "Signed out · Your answers were cleared from this clicker." (Section 7.)

### 4.4 After class `/deck/lecture-9/summary`

The header is a Google-Slides-style bar: "Lecture 9: Binary Search    Class summary, November 11", with tabs on the right: **Content · Lecture · Students** (the selected tab is a dark fill, as in v5).

**Content tab** (v5 slide 24, extended):

- Left: a deck grid (slides 10–27, as in v5). Slides with results get a tag under the thumbnail:
  - Amber ("18 of 48 correct") for weak slides
  - Green ("33 of 50 correct") for on-track slides
  - Grey ("Not asked" / "Skipped") where relevant
- Right panel, in this order:
  1. **"Recap from last lecture" (new: retention):** "Dropping constants (Lecture 8, slide 22) · Then 20 of 49 correct (41%) → Today 38 of 51 (75%) · Students improved since last lecture." If R1 was skipped in class: "Recap skipped today. It will be offered again next lecture." with [Keep for Lecture 10] [Drop it].
  2. **"Topics that need more explanation"** (v5), one box per weak slide:
     - "Why it's fast (12) · Checkpoint 1: 18 of 48 correct. 20 answered 500,000. · Likely misconception: halving once, not repeatedly. · Revisited in class."
     - Actions: **Add to Lecture 10 recap** (primary) · **Open slide**
     - Second box: "Recursive vs iterative (27) · Checkpoint 3: 22 of 31 correct. 6 answered iterative. · Likely misconception: the call stack uses no memory." Same actions.
     - After adding: "✓ In Lecture 10 recap · Undo".
  3. **"Question check" (new: answer-choice quality):** flags questions whose design may have weakened the results:
     - "Checkpoint 3: No one chose D. Consider replacing it."
     - "Checkpoint 2: 8 students typed 500. Offer it as a choice next time? [Add as a choice]"
     - Footnote: "Weak results can mean a hard topic or an unclear question."
  4. **"On track"** (v5): "Worked example (17): 33 of 50 correct"

**Open slide** (v5 slides 25–26, the Google Slides clone):

- The slide with "After this slide, 20 of 48 students answered 500,000" and a mini results table using the **same fixed results layout**.
- The misconception line, then "This topic may need more explanation or a clearer picture."
- Buttons:
  - **Add to Lecture 10 recap**
  - **Mark for revision** (secondary, v5). Opens the "Your note" field, pre-filled with "Add a picture of the list halving several times. Students read half as halving once."
  - **Save note**. Shows a visible confirmation, **"✓ Note saved. It will show the next time you open this deck."** (D3 Timi finding), and the filmstrip shows a "REVISE" tag on slide 12.
  - **Back to summary**

**Lecture tab** (v5 slide 27, **reworked so it leads with what to do**):

- At the top, "What stands out" with up to two takeaway callouts, each with an action button:
  1. "Participation dropped at Q3: 31 of 52 answered, after 22 minutes with no question (slides 18–27). → **Add a question near slide 22**". Clicking adds a revision note to slide 22: "✓ Note added to slide 22 for next time".
  2. "Q3 came 7 minutes before the end, when students may be packing up. → **Move Q3 earlier**". Same behaviour, note on slide 27.
- "Possible reasons" (v5 list) plus "These are counts and timing. They do not show which reason applies."
- **"See full timeline ▾"** expands the v5 charts: responses per question (R1 51, Q1 48, Q2 50, Q3 31) and minutes per slide group, with the legend: Lecture slides / Question / Revisit / Longest stretch without a question. Collapsed by default.

**Students tab** (v5 slide 28, toned down):

- "Students who may want a check in · Based on the 3 checkpoint questions today." (The recap is about last lecture, so it isn't counted here. Keep v5's numbers.)
- Table: Student ID · Answered · Correct · Not sure · Past 3 lectures. Keep the v5 rows. The last column is **plain regular-weight text** ("On the list 3 of 3 lectures"), **not bold orange** (D3 Timi finding).
- "The other 48 students answered at least 2 questions and got at least 1 right."
- **Invite these 4 to office hours**. Opens an inline draft message ("Hi, I'm holding extra office hours Thursday 2–3pm for anyone who wants to go over binary search…") with [Send] [Cancel]. Send shows "✓ Invitation sent to 4 students". It never names which students got it to anyone else.
- **Export list**: downloads a small CSV of the four rows (generated client-side).
- Right panel (v5): "What students were told" (three bullets) and "Use this list to offer help · It shows who answered wrong or Not sure most often. It is not a score and does not feed a gradebook."

There is no "next lecture" link in the summary. After "Add to Lecture 10 recap," the confirmation reads "✓ In Lecture 10 recap · It will be waiting when you open Lecture 10. [Open Lecture 10] · Undo". Otherwise the professor goes back to the Slides home and opens Lecture 10, as she would in real life.

### 4.5 Next lecture `/deck/lecture-10` (replaces v5 slide 29; closes the loop)

- Google Slides clone with "Lecture 10: Sorting Basics" open. The extension sidebar opens on its own with the same **"From last lecture"** box as Step 0 of Before class:
  - "Lecture 9: 1 slide flagged for recap"
  - "Why it's fast (Lecture 9, slide 12) · Last time: 18 of 48 correct. Most chose 500,000: halving once."
  - Recap question with new numbers: "Binary search on a sorted list of 4,000,000 items. About how many comparisons in the worst case?" A 22 ✓ · B 2,000 · C 2,000,000 · D 4,000,000
  - **Approve recap** · **Review** · **Skip this time**
- Below that: "Lecture 9 deck: 2 revision notes saved for next time it is taught. [Open Lecture 9]".
- Approving inserts R1 into Lecture 10's filmstrip after the title slide.

---

## 5. Seed data (keep the numbers consistent everywhere)

**Class:** 52 clickers. Roster: the two demo IDs plus 50 generated 9-digit IDs starting with `9034`.

**Recap R1 (from Lecture 8, slide 22 "Dropping constants")**

- Question: "An algorithm takes 7n + 2 steps. What is its Big-O?"
- A O(1): "thinks a formula means constant time"
- B O(n): correct
- C O(7n + 2): "keeps the constants"
- D O(n²): "confuses the term count with the growth rate"
- Last time 20 of 49. Today: A 3, B 38, C 7, D 1, Not sure 2. That's 51 answered.

**Checkpoint 1 (11, 12)**

- Question: "Binary search on a sorted list of 1,000,000 items. About how many comparisons in the worst case?" ~1 min
- A 20: correct
- B 1,000 (arrives as "100" to be fixed): "takes the square root instead of the log"
- C 500,000: "halving once, not repeatedly"
- D 1,000,000: "treats it like linear search"
- Final counts: A 18, B 4, C 20, D 2, Not sure 4. That's 48 of 52.
- Intermediate snapshot (for the simulation to pass through): 31 answered = A 12, B 2, C 13, D 1, Not sure 3.

**Checkpoint 2 (17), number**

- Question: "A sorted list has 1,000 items. In the worst case, about how many comparisons does binary search need?" ~1.5 min
- Correct answer: 10. Misconception labels for common wrong values: 500 → "halving once"; 1,000 → "linear search".
- Final: 10 → 33, 500 → 8, 1,000 → 4, other → 3, Not sure → 2. That's 50 of 52.

**Checkpoint 3 (27)**

- Question: "Which version of binary search uses more memory: recursive or iterative?" ~1 min
- A Recursive: correct
- B Iterative: "the call stack uses no memory"
- C They use the same: "doesn't count the call stack"
- D It depends on the list size: "mixes up time and memory"
- Final: A 22, B 6, C 3, D 0. That's 31 of 52. D = 0 drives the "Question check" flag.

**Regenerate alternates:** write one alternate draft per checkpoint, on the same topic, with misconception labels.

**Lecture timing** (v5 slide 27): groups 1–9 take 12 min · 10–12 take 9 min · 13–17 take 12 min · 18–27 take 22 min · 28–30 take 7 min. One revisit after Q1. The groups add up to 62 min of lecture; keep the v5 chart axis at 0–75 min.

**Students tab rows:** copy v5 slide 28 exactly, changing only the last column's styling. The IDs are 903418802, 903415564, 903422190 and 903407731.

---

## 6. What changes from v5, and why (build exactly these)

Each item has an ID. The team will use these IDs in the D4 report's "summary of key changes," so also write `CHANGES.md` listing every ID with a one-line description of what you built.

### TA feedback on D3 (Kernell Snow, Dec 1)

| ID | Change | Where |
|---|---|---|
| T1 | State the narrowed scope: large, slide-based lectures (a single line in the extension); the report and one-page outline say "large STEM lectures" | Extension sidebar |
| T2 | **Recap loop:** weak slides → "Add to Lecture N+1 recap" → the recap is approved in the next before-class flow → it runs at the start of the next lecture → the summary shows then vs. now | Before class step 0, In class R1, After class Content tab, Next lecture |
| T3 | **Remove** the end-of-lecture "Slides that need more time" screen. Its content lives in the after-class Content tab | In class step 12 |
| T4 | The Lecture tab leads with 1–2 takeaways that each have an action. The raw timeline is collapsed behind "See full timeline" | After class Lecture tab |
| T5 | Show the class-time cost: ~minutes per question and a total before approving; an elapsed timer on an open question; **Skip this checkpoint** | Before class step 2, In class |
| T6 | Every wrong choice carries a **misconception label** that the AI drafts and the professor reviews or edits; flag choices with none; the after-class view names the misconception | Before class steps 2–3, After class |
| T7 | Shared or inherited decks: checkpoints are separate slides and the original slides aren't changed; **Remove all checkpoints** | Before class step B, step 4 |
| T8 | Retention: then vs. now for recap questions | In class R1, After class Content tab |
| T9 | **Question check:** flags weak questions (unused choice, common typed wrong number to add as a choice) | After class Content tab |

### D3 self-evaluation fixes

| ID | Source | Change |
|---|---|---|
| E1 | Daiwik HE-2 (severity 3) | Results table: separate columns for choice, answer text, bar and count; counts written "N students"; "✓ Correct" in its own column. Use the same layout everywhere results appear (in class, on the class display, on the after-class slide). |
| E2 | Daiwik HE-7 | "N clickers not connected" status line, counted separately from "didn't answer" |
| E3 | Daiwik HE-4 | The Revisit button goes to the **first** source slide, with "Next source slide" to continue |
| E4 | Daiwik HE-4 | The Open/Close responses button keeps one style in every state |
| E5 | Daiwik note | **Reopen responses** after closing; **Hide results** after revealing |
| E6 | Priya CW, Timi HE | Rename "Edit" to **"Review"**; rows expand to show the full question and answers; an "Opened" marker; an "N of 3 reviewed" counter; per-row Approve / Remove / Regenerate; keep "Approve all" with the note on where each question goes; an inline (not modal) warning if some drafts are unopened |
| E7 | Priya CW | Placement is visible before inserting ("Each question goes right after its source slides") |
| E8 | Priya CW | A screen after "Done": "Ready for class" (step 5) |
| E9 | Priya CW (prototype limits) | Checkboxes, every Review button, and the drafting step all actually work |
| E10 | Sanjana CW | A–D keys disabled during number questions |
| E11 | Sanjana CW | An optional one-line **"Why"** per question, reviewed by the professor and shown on the class display when results are revealed. Nothing extra appears on the clicker. |
| E12 | Sanjana CW | Real ID entry with input errors; **sign out** clears the ID and answers before the clicker is handed on |
| E13 | Timi HE | A "✓ Note saved" confirmation after saving a revision note |
| E14 | Timi HE | The "Past 3 lectures" column is plain text, not bold orange |

### Teaching-practice concern (TA: "assumes a way of working")

| ID | Change |
|---|---|
| P1 | No phone or laptop needed to answer, so it works under any device policy. On the in-class "Clickers signed in" panel add the muted line "Students answer on clickers. No phones or laptops needed." |
| P2 | Everything after the results is optional and never automatic: Revisit, Reveal, recap (suggested, never auto-inserted), revision notes and Skip. Don't build anything that changes the deck or the class display without a professor press. |

**Do not change anything else from v5.** Keep the wording, the layout of each region, the numbers, the clicker key layout, the encouragement message, Not sure, private results by default, Q1–Q3 labels that leave slide numbers alone, the three after-class tabs, and "What students were told."

---

## 7. The clicker (right side of the In class flow)

Draw it as a simple handheld device, not a phone (see v5 slide 10):

- **Body:** about 300 × 520 px, `#FFFFFF` fill, 1.5 px `#6B7280` outline, 28 px corner radius (the only large radius in the app; it's a physical object). No shadow, no gloss.
- **Screen:** a rectangle with a 1 px `#1F2937` border, white background, Arial.
  - Top line: status at the left ("Connected" in green `#15803D` / "No signal" in amber `#B45309`) and "ID 903412345" at the right.
  - Message: two lines, centered, 16 px bold + 12 px regular.
- **Keys** (bordered white rectangles, 6 px radius, Arial 16 px bold):
  - Row: A B C D
  - Number pad: 1 2 3 / 4 5 6 / 7 8 9 / Clear 0 Send
  - Full-width **Not sure**
  - **New:** a small **Sign out** key under Not sure (12 px, muted). It asks "Press Send to sign out" to confirm.
- Pressed state: a `#F3F4F6` fill for 100 ms. Disabled keys: 40% opacity and not clickable.
- **Keyboard:** when the clicker has focus, a–d, 0–9, Backspace (= Clear), Enter (= Send) and n (= Not sure) work.
- **States** (all from v5 except the last two):
  - Not signed in
  - Signed in / waiting
  - Question open (MC)
  - Question open (number, A–D disabled)
  - Answer sent
  - Answer changed
  - Not sure sent
  - Number being typed
  - Number sent
  - Responses closed + your answer
  - Correct answer + your answer
  - No question open
  - Encouragement
  - No signal
  - **Invalid ID** (new)
  - **Signed out** (new)

---

## 8. Visual style

### Match the slides

The v5 prototype has a clear, plain look. Reproduce it.

- **Font:** **Arial** everywhere (the v5 font and Google Slides' default), with Helvetica and sans-serif fallbacks. One family, no display font. Use **one font, not Inter**.
- **Sizes** (from v5, as px at 1440 wide): 11, 12, 13, 15, 18, 24, plus 32 only for the start-screen heading. Use weights 400 and 700 only.
- **Color tokens** (the exact v5 palette; use nothing else):

| Token | Hex | Role |
|---|---|---|
| `--ink` | `#1F2937` | Text, dark pills, selected tab |
| `--muted` | `#6B7280` | Secondary text, device outline |
| `--line` | `#9CA3AF` | Borders, neutral bars |
| `--surface` | `#F3F4F6` | App background around canvases and panels |
| `--white` | `#FFFFFF` | Panels, slides |
| `--teal` | `#0F766E` | Primary buttons, links, selected slide |
| `--teal-soft` | `#CCFBF1` | Selected thumbnail fill, info box |
| `--green` | `#15803D` | Correct bars, "Connected" |
| `--green-soft` | `#DCFCE7` | On-track tags |
| `--amber` | `#B45309` | Most-common-wrong bar, warnings |
| `--amber-soft` | `#FEF3C7` | Callouts, "AI drafts" tag |

- **Shapes:** 1 px borders. Corner radius 4 px on panels, inputs and buttons, and 2 px on tags (the clicker body is the only exception). **No drop shadows** apart from a 1 px border on dropdown menus.
- **Buttons:** primary is a solid teal fill with white text. Secondary is white with a 1 px teal border and teal text. Text buttons are teal text only. All are 32–36 px tall with left-aligned or centered labels. No pill-shaped buttons.
- **Bars:** solid fills (green for correct, amber for the most common wrong answer, grey for the rest). Square ends.
- **Layout:** left-aligned text, dense, tool-like (an editor, not a landing page). Panels sit edge to edge with 1 px dividers, like Google Slides.

### Banned: common "AI-generated UI" tropes

These patterns are widely recognised as signs of AI-generated interfaces. **None of them may appear:**

1. Gradients of any kind, especially purple/indigo/violet → blue or pink. Includes gradient text (`background-clip: text`) and gradient buttons or borders.
2. Indigo, violet or purple anywhere, including Tailwind's default `indigo-500/600`, `violet-*` and `purple-*`.
3. Glassmorphism (frosted, blurred, translucent panels), glows, neon accents, and dark backgrounds with cyan or neon accents.
4. Soft, large drop shadows (`shadow-lg/xl`), floating cards, cards inside cards.
5. Big corner radii everywhere (`rounded-xl/2xl/3xl`), pill-shaped everything, excessive pill badges ("New", "Beta", "AI").
6. Inter, Roboto or system-ui as the font, or a display/body font pairing. Use Arial only.
7. Emoji used as icons, sparkle ✨ "AI" icons, or a decorative icon on every heading or button (Lucide-icon-everywhere look).
8. A colored thick left border on rounded cards.
9. Rows of identical icon + heading + text cards.
10. "Hero metric" dashboards: giant numbers with tiny labels and decorative stat tiles. Numbers in this app sit in sentences or tables, as in v5.
11. Centered-everything layouts, full-screen hero sections, marketing copy.
12. Bounce or elastic easing, confetti, shimmer skeletons, pulsing dots, typing animations.
13. Generic placeholder people ("John Doe", "Sarah Johnson", "Michael Chen"). Use only the personas and the 9-digit IDs.
14. Toasts stacking in a corner. Confirmations appear inline, next to the thing they confirm (as in v5: "✓ Approved", "Edited", "C sent ✓").
15. A dark mode. Light only, like Google Slides.

**Self-check before finishing:** grep the code for `gradient`, `indigo`, `violet`, `purple`, `backdrop-blur`, `shadow-lg`, `rounded-2xl`, `rounded-3xl`, `font-family` lines naming Inter or Roboto, and emoji characters. There should be no matches, apart from this rule in comments if you copy it.

---

## 9. Out of scope (don't build)

- Login, accounts, settings, onboarding, help pages, notifications
- Real AI generation, a real Google Slides integration, real clicker hardware or networking, a backend or persistence. State resets on reload, and that's fine.
- Editing slide content (the canvas is read-only apart from checkpoint slides)
- Mobile layouts
- Real email delivery and LMS/Canvas sync. The Invite button only shows the inline confirmation.
- Any demo menu, flow picker, prototype control panel, reset button or on-screen hints

---

## 10. Acceptance checklist

Go through every item in the deployed build before calling it done.

**Flows**

- [ ] `/` is a Slides-style home list. Every task is reachable by clicking through the product alone, and each task's starting URL also works on its own.
- [ ] There are no prototype controls, flow pills, step captions or hints anywhere in the UI.
- [ ] Task 1 completes start to finish: open the extension from the Extensions menu → approve the recap → tick or untick groups → generate (including the slide 13 error) → expand and review every draft → fix "100" to "1,000" → see "was 100" → approve or remove or regenerate individual rows → Approve all (including the unopened-drafts note) → see insertions (R1, Q1–Q3) → Ready for class → Start presenting.
- [ ] Task 2 completes: sign in (including both ID errors) → R1 (open it, and also Skip it on a second run) → Q1 open → C → change to A → Not sure → close (including the early-close note) → read results in the fixed layout → reveal → hide → revisit slide 11 → next source slide 12 → resume → Q2 (A–D disabled, type 10, send; encouragement shows if Q1 was left unanswered) → Q3 (the scripted "No signal" on Maya's first send, retry works; "2 clickers not connected" shows) → end lecture → clickers signed out → Open class summary.
- [ ] Error states reachable by normal use in class: no signal and reconnect, answer after close, 2 clickers not connected, reopen responses, encouragement.
- [ ] `README.md` has a "How to see each state" section.
- [ ] Task 3 completes: Content tab (then vs. now, weak topics with misconceptions, Question check, add to Lecture 10 recap with undo) → open slide → mark for revision → note saved confirmation → Lecture tab takeaways and actions → full timeline toggle → Students tab → invite → Next lecture shows the recap ready → approve it.
- [ ] Reloading any page starts that page fresh.

**Fidelity**

- [ ] Every change ID in Section 6 is built and listed in `CHANGES.md`.
- [ ] Nothing else differs from v5 in copy, numbers or layout.
- [ ] Numbers match Section 5 on every screen where they appear.
- [ ] No step captions or hints that give away tasks.

**Style**

- [ ] Arial only, only the 11 color tokens, 1 px borders, no shadows, small radii.
- [ ] The grep self-check in Section 8 returns nothing.
- [ ] Keyboard-only run through all three tasks works; focus is always visible; correct and warning states have text, not just color.

**Delivery**

- [ ] Deployed on Vercel at a public URL with no login.
- [ ] `README.md` has run and deploy steps.
- [ ] `CHANGES.md` is written.

---

## Sources for the banned list

- Impeccable anti-patterns: https://www.mintlify.com/pbakaus/impeccable/concepts/anti-patterns
- Anti AI slop ban list: https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list
- How to detect AI slop in your design: https://github.com/Laith0003/ux-skill/wiki/How-to-detect-AI-slop-in-your-design
- 7 signs a UI has been vibe coded: https://www.thefountaininstitute.com/blog/signs-vibe-coded-ui
- Escaping AI slop, overused UI patterns: https://noqta.tn/en/blog/ai-design-slop-overused-ui-patterns-fix-2026
- I tried to make Claude Code stop producing AI slop: https://uxplanet.org/i-tried-to-make-claude-code-stop-producing-ai-slop-fa594f6b5981
