# Lecture Checks — D4 final prototype

Interactive prototype for CS 6750 (team X-Ray Binaries). Turns lecture slides into clicker questions and sends wrong answers back to the slide that caused them.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
# or a production build:
npm run build && npm start
```

Open in a desktop browser at 1440×900 (works down to 1280×800; below 1024 px it shows a "please open on a laptop or desktop" message).

## Deploy to Vercel

```bash
npm i -g vercel
vercel          # from the repo root; accept defaults
vercel --prod   # public URL, no login required
```

Or push to GitHub and import the repo at vercel.com/new — framework preset "Next.js", all defaults.

## How the prototype is organized

- `/`: the **Lecture Checks** platform home. Taught decks have a **Post Lecture Metrics** link next to **Open in Google Slides**. Google Drive and Google Slides are simulated, with no account or API connection.
- The home library supports class filters, search, and list and grid views. **Upload lecture** opens a preview showing the Google Drive folder `Lecture Checks / <class>`; it does not select, store, or upload files.
- `/open/<deck>`: "Redirecting to Google Slides…", then the deck opens in the Slides clone.
- `/deck/lecture-9`: the already-taught Binary Search deck, with existing question slides and post-lecture metrics.
- `/deck/lecture-10`: the Sorting Basics deck for drafting, inserting, and presenting questions. The teal ✓ on the right opens **Lecture Checks**.
- `/deck/lecture-10/present`: presenter view plus Maya's clicker. Open it from the deck after inserting questions.
- `/lectures/lecture-9`: one-page Post Lecture Metrics. Use the Section dropdown to switch to Section B. Slide links open question details, and **View list** opens the student check-in list.
- `/?course=cs1301&tab=retention`: the class Retention grid. Planned checks reflect the choices on Post Lecture Metrics.

Use **Questions in this deck** to edit or remove inserted questions. **Create your own question** supports multiple-choice and number answers. **Version history** previews or restores saved sets without changing historical metrics. State survives reloads in the same browser tab.

Lecture 9 has 14 slides in 4 topics (section dividers on 2, 4, 8 and 11). Slide types have their own backgrounds: title = navy, section = sand, content = white with a topic label, checkpoint = deep teal, recap = dark gold.

## Starting links for the three evaluation tasks

| Task | Start URL |
|---|---|
| 1 Before class (Dr. Smith) | `/`, then "Open in Google Slides" on Lecture 10 (or `/deck/lecture-10` directly) |
| 2 In class (Dr. Smith + Maya) | `/deck/lecture-9/present`, or "Start presenting" after inserting Lecture 10 questions |
| 3 After class (Dr. Smith) | `/lectures/lecture-9` |

Lecture 9's metrics are historical demo data. Lecture 10 carries inserted questions into presenter view and saves completed runs in the same browser tab.

## How to see each state

Scripted triggers (not shown anywhere in the UI):

- **Classmates' answers**: when the professor presses "Open responses", the other 51 clickers answer on their own over ~10 seconds. Closing early freezes the counts; Reopen continues them.
- **Generator form**: choose Recap, Re-ask, or None in Lecture 9 metrics, then open Lecture 10. Toggle Start of lecture items and Sorting Basics slides to update the class-time estimate. Swap switches the Retention check.
- **Unopened-drafts note**: press "Approve all and insert" without opening every draft.
- **ID errors (clicker)**: Send an ID that is not 9 digits → "Student IDs are 9 digits." Send a 9-digit ID that isn't on the roster → "ID not found for this class." Valid IDs: Maya's `903412345`, the four Students-tab IDs, or any `9034…` roster ID.
- **Encouragement**: leave Checkpoint 1 unanswered (close it without answering), then open Checkpoint 2. Maya's clicker shows "Give this one a try" and the panel shows "Encouragement is on".
- **Early-close note**: close a question while under 75% have answered.
- **Lost connection**: Maya's first answer on Checkpoint 3 fails with "No signal / Not sent". Any key reconnects and resends. While Checkpoint 3 is open the panel shows "2 clickers not connected".
- **Answer after close**: press a key on the clicker after responses close.
- **Reveal / Hide / Reopen**: available on every results panel.
- **Revisit**: on Checkpoint 1 results, "Revisit source slides (5)" jumps the class display to Selection sort; "Resume lecture" returns to the results.
- **End lecture**: on the last slide. Ending signs all clickers out and offers Post Lecture Metrics.
- **Revision notes**: open a Slide link, then select Mark for revision and Save note. The source slide gets a REVISE tag.
- **Send to TAs**: edit or copy the generated office-hours draft. Send simulates delivery; no email is sent. Including students updates the disclosure in the check-in list.
- **Start of lecture**: approve the Lecture 10 drafts to insert R1–R3 after the title slide. In presenter view, a Recap re-shows its source slide before opening responses.
- **Other rail add-ons**: Calendar / Keep / Tasks open a side panel with an empty state.
