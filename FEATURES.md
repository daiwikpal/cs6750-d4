# Lecture Checks: Features by Flow and Why They Were Added

Lecture Checks helps a professor **prepare questions from an existing slide deck, check understanding during class, and decide what to reteach or re-ask next time**. It is designed for large, slide-based STEM lectures.

**NEW** marks features added in the latest D4 update. **REDESIGNED** marks existing features substantially changed in that update. **D1** refers to research and problem framing, **D2** to ideation and design requirements, **D3** to prototype evaluation, and **TA feedback** to instructor-facing critique. For features added during team review, the rationale identifies the earlier requirement they support, not a claim that the TA requested the exact feature.

## 1. Find and Open a Lecture

| Feature | Why it was added |
|---|---|
| Library with class filters, search, and list/grid views | **D2:** Instructors teach from multiple decks and classes. The Library gives them one place to find a deck without turning Lecture Checks into a separate slide editor. |
| Open in Google Slides and the Lecture Checks extension | **D2 + TA feedback:** The early concept looked too much like Kahoot, and its connection to slides was unclear. The familiar Slides workspace makes the deck, not a separate quiz app, the starting point. |
| Extension home with question authoring, version history, presentation, and metrics | **D2:** Opening the extension does not force the professor to generate questions. They can return to the same deck to review, edit, present, or inspect results. |
| **NEW:** More taught lectures and clearer deck statuses | **TA feedback + D3:** Lectures 6–8 give the Retention grid actual decks and reports to link to. Statuses such as **Taught, 2 sections**, **Ready, 3 checkpoints**, and **Not prepared** make it clear what is available. Metrics are disabled when there are no results. |
| Upload lecture dialog for PowerPoint or PDF | **D2 + TA feedback:** The dialog shows how a professor could bring in an existing or inherited deck and where it would live in Drive. It is a prototype; no files are uploaded. |

## 2. Prepare Questions Before Class

| Feature | Why it was added |
|---|---|
| Select source slides and generate checkpoint drafts | **D1 + D2:** Instructors can check whether students can apply a concept without writing every question from scratch. Working checkboxes, drafting progress, and Cancel address **D3** prototype limitations. |
| Review answers, correct choices, and misconception labels | **D3 + TA feedback:** The professor needs to see what each wrong answer is intended to catch and decide whether the interpretation is credible. Labels and full answers are visible before approval. |
| Approve, remove, or regenerate drafts; track which ones were opened | **D3:** Opened markers, a reviewed count, and an inline warning before inserting unopened drafts make it easier to catch missed questions without forcing a rigid review sequence. |
| Write custom questions and edit numeric answer keys | **D2 + TA feedback:** Professors can use their own questions when a draft is not right. Numeric questions suit STEM examples by asking students to supply an answer rather than recognize one. |
| Review draft order and restore previous question versions | **D2 + D3:** Instructors can adjust the draft order and recover an earlier question set. Final insertion still groups checkpoints by source slide to preserve teaching context. |
| Insert separate checkpoint slides; undo insertion or remove checkpoints | **TA feedback:** Instructors can use Lecture Checks with shared or inherited decks. Original slides stay intact, and checkpoint slides are visually distinct. |
| **NEW:** Start of lecture block with live class-time estimate | **TA feedback:** Show how follow-up fits the next class. Lecture 10 opens with planned Recaps and Re-asks selected. The professor can review, uncheck, or swap items and see the combined time cost before approving. |
| Ready for class screen and Start presenting | **D3:** The low-fi Done action lacked a clear destination. The ready screen confirms the deck was updated and gives the professor a next step. |

## 3. Present and Check Understanding During Class

| Feature | Why it was added |
|---|---|
| Presenter view with simulated physical clickers | **D1 + D2:** Students can answer without reaching for a phone or laptop. The professor gets more evidence than silence after “Any questions?” or responses from a few confident students. |
| Student ID entry, validation, connection feedback, and sign-out | **D2 + D3:** The prototype distinguishes invalid or unknown IDs, shows connection problems, and clears the clicker on sign-out before it is handed to someone else. The demo student ID is `903412345`. |
| Multiple-choice, numeric answers, and Not sure | **D1 + D2:** Students can admit uncertainty rather than guess. Disabling A–D on numeric questions addresses a **D3** finding by making the available input clear. |
| Open, close, reopen, or skip responses; elapsed timer and early-close warning | **D3 + TA feedback:** Consistent controls show the current state. The timer and response count help the professor decide whether to wait, move on, or skip when class time is tight. |
| Live answer counts and separate nonresponse/disconnection indicators | **D1 + D3:** A student who did not answer is not the same as a clicker that could not connect. Counts, answer labels, and a separate **✓ Correct** indicator make results easier to read. |
| Private results by default, with Reveal, Hide, and an optional “Why” | **D2 + D3:** The professor decides when to show aggregate results. A short explanation helps students understand the reasoning instead of just seeing the correct choice. |
| Encouragement after a missed response | **D1 + D2:** A student who sat out a question can receive a private prompt to try the next one without being singled out. |
| Revisit the original source slide, then resume | **D2 + D3 + TA feedback:** A wrong-answer pattern can lead to an immediate teaching action. With multiple source slides, Revisit starts with the first. |
| **NEW:** Recap and Re-ask behave differently in presenter view | **TA feedback:** A **Recap** re-shows the source slide before opening responses. A **Re-ask** goes straight to the question. This distinguishes reteaching from collecting better evidence, and the professor can skip either one. |
| End lecture and open Post Lecture Metrics | **D3 + TA feedback:** Finishing signs out clickers and gives the professor a direct route to results instead of introducing another decision screen while class is ending. |

## 4. Interpret Results and Decide What to Do Next

| Feature | Why it was added |
|---|---|
| **REDESIGNED:** One-page Post Lecture Metrics with a Section dropdown | **TA feedback:** Answer “What does the professor do next?” The Lecture 9 report removes the session picker and three-tab detour. Switching between Section A and Section B changes the report without losing the shared Lecture 10 plan. |
| **NEW:** Answered, Correct, and Time on questions summary | **D1 + TA feedback:** Three small stats distinguish participation, understanding, and class-time cost without requiring professors to read several charts or a timeline first. |
| **NEW:** Stacked answer distributions and consistent Signal thresholds | **D1 + TA feedback:** The bar shows what students chose; **Signal** shows how many signed-in students answered. For example, Section A’s Q3 was **71% correct among respondents**, but only **31 of 52** answered, so its Signal is **Weak**. |
| **NEW:** “AI suggested” and “Edited by you” misconception labels | **TA feedback:** A label is an interpretation of an answer pattern, not proof of what a student was thinking. The professor can see its source and edit it after class. |
| **NEW:** Recap / Re-ask / None for each question, with a five-minute budget | **TA feedback:** Turn each result into a decision. **Recap (3 min)** is for reteaching and checking again; **Re-ask (1 min)** is for weak evidence or checking memory; **None** leaves the topic out. The budget updates immediately and flags plans over five minutes. |
| **NEW:** Open Lecture 10 carries the plan into the deck | **TA feedback:** The professor decides what to bring back while the results are fresh, then reviews and approves the questions in the deck they will teach from. Choosing an action in metrics does not insert anything. |
| **REDESIGNED:** Slide detail with the exact question, answer breakdown, choice check, and revision notes | **D3 + TA feedback:** Seeing the question alongside its source slide makes the results interpretable. An unused distractor, such as Q3’s choice D in Section A, is flagged only in detail. **✓ Note saved** confirms the revision, and the deck marks the source slide **REVISE**. |
| **NEW:** Send to TAs draft for office hours | **D1 + TA feedback:** A draft based on the selected section’s results gives TAs likely misconceptions and concrete teaching prompts without adding reporting work. The professor can edit or copy it, or simulate sending it; no email is delivered. |
| **REDESIGNED:** Student check-in list, CSV export, and privacy disclosure | **D1 + D3:** Keep help supportive, not punitive. The report shows only how many students may want a check-in. The separate list supports follow-up without turning the dashboard into a gradebook. Sharing IDs with TAs is off by default; opting in and sending updates **What students were told**. **Past 3 lectures** uses plain text rather than warning styling. |
| **NEW:** Shared state across the report, slide detail, and next deck | **D2 + TA feedback:** Choices, edited labels, notes, inserted slides, and send status stay in sync and survive a reload in the same browser tab. They are not synced across devices or accounts. |

## 5. Track Learning Across Lectures

| Feature | Why it was added |
|---|---|
| **REDESIGNED:** Then-versus-now Retention on the lecture report | **TA feedback:** Show what happened after a topic was revisited. **Dropping constants** went from **41% in Lecture 8** to **75% in Lecture 9** in the demo results. |
| **NEW:** Class-level Retention grid | **TA feedback:** Track what students remember over time, not just what they got right today. The grid puts repeated checks side by side, distinguishes weak evidence from low correctness, shows planned follow-ups, and links to results. |
| **NEW:** Default-on, optional Retention check in the Lecture 10 demo | **TA feedback + D2:** Support spaced retrieval without imposing a teaching routine. The demo prioritizes a due topic with the lowest recent score. It suggests **Lists and indexing** first; **Swap** picks **Linear search**. The professor can uncheck it, and results from a completed Lecture 10 run feed back into Retention. |

The biggest change from D3 is that **Post Lecture Metrics no longer stops at reporting performance**. It helps the professor distinguish a likely misconception from low participation, choose whether to reteach or re-ask, see the time cost, and carry the decision into the next deck.

## Sources

- [Original D4 plan](PLAN.md) — D1–D3 rationale and original change IDs.
- [Post Lecture Metrics redesign plan](reference/post-class-plan/PLAN.md) — latest TA feedback and redesign rationale.
- [Implementation history](CHANGES.md) — prototype changes and their IDs.
