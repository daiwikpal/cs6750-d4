## Post Lecture Metrics redesign

- Replaced the historical metrics tabs and session picker with a single action-oriented report and a section dropdown.
- Added answer distributions, consistent Signal thresholds, synced next-lecture choices, and a five-minute budget.
- Added editable misconception labels, revision notes, a student check-in list, and a simulated TA email composer.
- Connected the Lecture 10 Start of lecture sidebar to the shared plan and restored the Lecture 9 presenter route.
- Added earlier CS 1301 lectures, a Retention grid, stable checkpoint numbering, and browser-tab persistence.

# CHANGES.md — Section 6 change IDs

## TA feedback on D3

- **T1** — Scope line in the extension sidebar: "Built for large, slide-based lectures. Works with any deck you present, including shared ones."
- **T2** — Full recap loop: "Include a recap from last lecture?" in the generator form, the "From last lecture" box in Lecture 10 → in-class R1 with "Open/Skip" → after-class "Recap from last lecture" with then-vs-now → recap waiting in Lecture 10's deck with Approve inserting R1.
- **T3** — End-of-lecture "Slides that need more time" screen removed; last slide panel shows only "Last slide of the lecture", counts, and "End lecture".
- **T4** — Lecture tab leads with two takeaway callouts, each with an action ("Add a question near slide 10", "Move Q3 earlier"); raw charts behind "See full timeline ▾".
- **T5** — "~1 min / ~1.5 min" per draft, "3 checkpoints + 1 recap ≈ 4.5 min of class time", elapsed timer on an open question, "Skip this checkpoint" on every closed checkpoint.
- **T6** — Misconception label under every wrong choice in review (collapsed and expanded), editable "Misconception this choice catches:" fields with a "No misconception attached" flag when empty; after-class views name the misconception.
- **T7** — "Checkpoints are added as separate slides. Your original slides are not changed." plus working "Remove all checkpoints" (returns the deck to its 14 original slides) and "Undo insert".
- **T8** — R1 close shows "Last time 20 of 49 (41%) · Today 38 of 51 (75%)"; the same then-vs-now appears in the after-class recap box.
- **T9** — "Question check" box: unused choice flag on Q3 ("No one chose D") and "8 students typed 500. Offer it as a choice next time? [Add as a choice]".

## D3 self-evaluation fixes

- **E1** — One fixed results layout everywhere (open, results, revealed class display, after-class slide): separate columns for choice, answer text, bar, count written "N students"-style counts, "✓ Correct" in its own column.
- **E2** — "2 clickers not connected" line while Q3 is open and in its results; counted separately from "didn't answer".
- **E3** — Revisit jumps to the first source slide (5) with "Next source slide (6) →" to continue.
- **E4** — The Open/Close responses button keeps one style in every state.
- **E5** — "Reopen responses" after closing (simulation resumes toward the scripted finals); "Hide results" after revealing.
- **E6** — "Edit" renamed "Review"; rows expand inline with full question, answers, ✓ and misconception labels; "○ Not opened / ✓ Opened" marker; "N of 3 reviewed" counter; per-row Approve / Remove / Regenerate (pre-written alternates, same correct letter); "Approve all and insert" with the placement note and the inline "N drafts not opened yet. Insert anyway?" warning.
- **E7** — Placement text visible before inserting: "Each question goes right after its source slides. The recap goes after your title slide."
- **E8** — "Ready for class" screen after Done: counts, class-time estimate, "Clickers connect when you start presenting.", Start presenting → and Back to home.
- **E9** — Checkboxes, every Review button, and the auto-advancing "Drafting N questions" step ("1 of 3 ready" …, with Cancel) all work.
- **E10** — A–D keys are disabled (dimmed, aria-disabled) during the number question.
- **E11** — Optional "Why (shown to the class when you reveal results)" field in review; shown on the classroom display on reveal; nothing extra on the clicker.
- **E12** — Real 9-digit ID entry with both error states; the Sign out key asks "Press Send to sign out" and clears ID + answers.
- **E13** — "✓ Note saved. It will show the next time you open this deck." inline confirmation after saving a revision note, plus a "REVISE" tag on the filmstrip.
- **E14** — "Past 3 lectures" column is plain regular-weight ink text ("Listed 3 of 3 times"), not bold orange.

## Lecture Checks authoring update

- Lecture 8 has its own historical class summary, linked from the platform home.
- Taught and upcoming decks use the same extension home and authoring controls.
- Recap recommendations lead with the evidence and learning objective.
- Authors can create their own questions, reorder drafts or inserted questions, change numeric answer keys, and preview or restore saved versions during the session.

## Teaching-practice concern

- **P1** — Muted line on the in-class "Clickers signed in" panel: "Students answer on clickers. No phones or laptops needed."
- **P2** — Revisit, Reveal, recap, revision notes and Skip are all optional professor presses; nothing changes the deck or class display automatically.

## Visual refresh

The D4 build moved from wireframe styling to a themed course deck (navy title band, gold accent, footer) plus a more realistic Slides chrome and hardware-style clicker. Mini slide renders in filmstrips and grids. The §8 banned list is kept in full: Arial only, light mode, ≤120 ms fades, no gradients/purple/blur/glow/large shadows/pills, ✓+text alongside color.

## Iteration 2 (team review, Dec 2026)

- **N1**: Platform home at `/` ("Lecture Checkpoints", connected to Google Drive): lecture decks from Drive with status and "Open in Google Slides ↗", plus a class-metrics table across lectures. The after-class summary moved onto the platform (`/lectures/lecture-9`).
- **N2**: "Redirecting to Google Slides…" page (`/open/<deck>`) between the platform and the Slides clone.
- **N3**: Google-style add-on rail on the right of the Slides clone (Calendar, Keep, Tasks, Lecture Checkpoints) for one-click opening.
- **N4**: Extension Home with options (Generate checkpoint questions / Checkpoints in this deck, Present with clickers, Class metrics), a deck status line, and "← Home" on every view.
- **N5**: Google Form-style generator: recap Yes/No with preview, slide groups ticked by topic, live class-time estimate, Generate / Clear form. The number of drafts follows the ticked groups.
- **N6**: Shorter decks so testers can read them through: Lecture 9 has 14 slides in 4 topics with section dividers and real content (code, diagrams). Lecture 8 has 8 slides and Lecture 10 has 9. Topic headers appear in the filmstrip. All slide references were renumbered (Checkpoint 1 (5, 6), Checkpoint 2 (7), Checkpoint 3 (13), recap from Lecture 8 slide 7).
- **N7**: Slide backgrounds by type: title (navy), section (sand), content (white + topic label), checkpoint (deep teal), recap (dark gold), so inserted questions stand out in the filmstrip and on the class display.
- **N8**: Richer metrics. Lecture tab: a question-by-question table (answered, Not sure, didn't answer, not connected, correct, median time), last-question participation across the term, and a topic timeline. Students tab: answered/correct distributions, a "Pattern" column explaining why each student is listed, and Not sure use across the term.
