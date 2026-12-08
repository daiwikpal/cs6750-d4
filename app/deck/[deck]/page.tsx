"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SlidesChrome, type StripItem } from "@/components/SlidesChrome";
import { SlideRender, CheckpointSlideRender, SlideThumbFit } from "@/components/Slides";
import { useSession, type QuestionVersion } from "@/components/Session";
import { alternates, type Checkpoint } from "@/data/checkpoints";
import { deckFooter, decks, generated, initialQuestions, isDeck, questionPlacements } from "@/data/questions";
import { isMetricsDeck, retentionCandidates, type NextChoice } from "@/data/metrics";
import { startItems } from "@/data/start-of-lecture";

type View = "home" | "questions" | "generate" | "drafting" | "review" | "edit" | "history" | "ready";
type Draft = { question: Checkpoint; opened: boolean; approved?: boolean; removed?: boolean; edited?: boolean };
const otherPanels = {
  calendar: ["Calendar", "No events for the rest of today"], keep: ["Keep", "No notes yet"], tasks: ["Tasks", "No tasks"],
} as const;
type Panel = "lc" | keyof typeof otherPanels;

export default function DeckPage({ params, searchParams }: { params: Promise<{ deck: string }>; searchParams: Promise<{ from?: string }> }) {
  const { deck } = use(params);
  const { from } = use(searchParams);
  if (!isDeck(deck)) notFound();
  return <DeckEditor key={`${deck}:${from ?? ""}`} deck={deck} plan={deck === "lecture-10" && from === "lecture-9"} />;
}

function DeckEditor({ deck, plan }: { deck: keyof typeof decks; plan: boolean }) {
  const { session, setSession } = useSession();
  const slides = decks[deck];
  const templates = generated[deck];
  const title = slides[0].title;
  const is9 = deck === "lecture-9";
  const is10 = deck === "lecture-10";
  const latest = session.runs[deck]?.[0];
  const taught = isMetricsDeck(deck) || !!latest;
  const summary = isMetricsDeck(deck) ? `/lectures/${deck}` : latest ? `/lectures/${deck}/sessions/${latest.id}` : null;
  const label = deckFooter(deck);
  const history = session.versions[deck] ?? [{ label: taught ? "As taught" : "Original deck", questions: initialQuestions(deck) }];
  const [preview, setPreview] = useState<number | null>(null);
  const active = history[0].questions;
  const shown = preview === null ? active : history[preview]?.questions ?? active;
  const [selected, setSelected] = useState(is9 ? "s6" : "s1");
  const [panel, setPanel] = useState<Panel | null>(is10 ? "lc" : null);
  const [view, setView] = useState<View>(plan || (is10 && !session.versions[deck]) ? "generate" : "home");
  const defaults = () => templates.filter((q) => !is10 || q.id !== "q4").map((q) => q.id);
  const [picked, setPicked] = useState<string[]>(defaults);
  const [loop, setLoop] = useState(false);
  const [count, setCount] = useState(0);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [warning, setWarning] = useState(false);
  const [notice, setNotice] = useState(false);
  const [editor, setEditor] = useState<Checkpoint | null>(null);
  const [returnTo, setReturnTo] = useState<"questions" | "review">("questions");
  const [numeric, setNumeric] = useState("");
  const [expandedStart, setExpandedStart] = useState<string | null>(null);
  const [unchecked, setUnchecked] = useState<Partial<typeof session.nextChoices>>({});
  const [undoQuestions, setUndoQuestions] = useState<Checkpoint[] | null>(null);

  function saveVersion(questions: Checkpoint[], action: string) {
    const version: QuestionVersion = { questions, label: action };
    setSession((s) => ({ ...s, versions: { ...s.versions, [deck]: [version, ...history] } }));
    setPreview(null);
  }

  const starts = is10 ? startItems(session) : [];
  const visibleStarts = is10 ? startItems({ nextChoices: { ...session.nextChoices, ...unchecked }, retention: { ...session.retention, off: false } }) : [];
  const startTime = starts.reduce((n, item) => n + item.minutes, 0);
  function generate() {
    const opening = starts.map(({ question, kind }, i) => ({ ...question, label: `R${i + 1} ${kind}` }));
    setDrafts([...opening, ...templates.filter((q) => picked.includes(q.id))].map((question) => ({ question, opened: false })));
    setNotice(loop);
    setWarning(false);
    setCount(0);
    setView("drafting");
  }

  useEffect(() => {
    if (view !== "drafting") return;
    const timers = drafts.map((_, i) => setTimeout(() => setCount(i + 1), 550 * (i + 1)));
    timers.push(setTimeout(() => setView("review"), drafts.length * 550 + 250));
    return () => timers.forEach(clearTimeout);
  }, [view, drafts]);

  function updateDraft(id: string, update: (draft: Draft) => Draft) {
    setDrafts((list) => list.map((d) => d.question.id === id ? update(d) : d));
    setWarning(false);
  }

  function move<T>(list: T[], index: number, delta: number) {
    const next = [...list];
    [next[index], next[index + delta]] = [next[index + delta], next[index]];
    return next;
  }

  function insert() {
    const kept = drafts.filter((d) => !d.removed).map((d) => d.question);
    const reviewedIds = new Set(drafts.map((d) => d.question.id));
    const extras = active.filter((q) => !reviewedIds.has(q.id) && !(is10 && q.recapFrom));
    const next = questionPlacements([...kept, ...extras]).map(({ question, number }) => ({
      ...question, label: question.recapFrom ? `${number} ${question.startKind ?? "Recap"}` : `Checkpoint ${number.slice(1)}`,
    }));
    setUndoQuestions(active);
    saveVersion(next, "Generated and inserted questions");
    setSelected(kept[0]?.id ?? next[0]?.id ?? "s1");
    setView("ready");
  }

  function edit(question?: Checkpoint, from: "questions" | "review" = "questions") {
    const slide = slides.find((s) => `s${s.n}` === selected) ?? slides[0];
    const fresh: Checkpoint = {
      id: `manual-${crypto.randomUUID()}`, label: "Custom question", kind: "mc", question: "",
      sourceSlides: [slide.n], sourceTitle: slide.title, afterLabel: `After ${slide.title}`,
      est: "~1 min", minutes: 1, finals: {},
      choices: ["A", "B", "C", "D"].map((letter, i) => ({ letter, text: "", correct: i === 0 })),
    };
    const current = question ?? fresh;
    setEditor(current);
    setNumeric(current.correctNumber?.toString() ?? "");
    setReturnTo(from);
    setView("edit");
    if (from === "review") {
      updateDraft(current.id, (d) => ({ ...d, opened: true }));
      setSelected(`s${current.sourceSlides[0]}`);
    }
  }

  const editorValid = !!editor?.question.trim() && (editor.kind === "number"
    ? /^\d{1,9}$/.test(numeric)
    : editor.choices?.every((c) => c.text.trim()));

  function saveEdit() {
    if (!editor || !editorValid) return;
    const previous = returnTo === "review" ? drafts.find((d) => d.question.id === editor.id)?.question : active.find((q) => q.id === editor.id);
    const answer = editor.kind === "number" ? Number(numeric) : undefined;
    const next = { ...editor, correctNumber: answer };
    if (previous && answer !== undefined) next.correctBucket = previous.correctBucket ?? String(previous.correctNumber ?? answer);
    if (previous && (answer !== previous.correctNumber || editor.question !== previous.question || editor.choices !== previous.choices)) {
      next.callout = undefined;
      next.revisitLine = undefined;
    }
    if (returnTo === "review") {
      if (previous) updateDraft(editor.id, (d) => ({ ...d, question: next, edited: true, opened: true }));
      else setDrafts((list) => [...list, { question: next, opened: true }]);
    } else {
      saveVersion(previous ? active.map((q) => q.id === next.id ? next : q) : [...active, next], previous ? "Edited question" : "Added custom question");
      setSelected(next.id);
    }
    setView(returnTo);
  }

  const strip: StripItem[] = slides.map((s) => ({
    key: `s${s.n}`, num: String(s.n), title: s.title,
    header: s.kind === "section" ? `${s.sec} ${s.title}` : undefined,
    tag: session.notes.some((n) => n.deck === deck && n.slide === s.n) ? "REVISE" : undefined,
    thumb: <SlideThumbFit><SlideRender slide={s} deckLabel={label} illus={is9} /></SlideThumbFit>,
  }));
  // Keep questions in the explicitly chosen order, without changing the source-slide links.
  const placements = questionPlacements(shown);
  placements.forEach(({ question: q, after, number }) => {
    const index = strip.findIndex((s) => s.key === `s${after}`);
    let end = index + 1;
    while (end < strip.length && !strip[end].key.startsWith("s")) end++;
    strip.splice(end, 0, {
      key: q.id, num: number, title: q.question,
      tag: view === "ready" ? "NEW" : undefined,
      thumb: <SlideThumbFit><CheckpointSlideRender cp={q} status="Responses closed" deckLabel={label} number={number} /></SlideThumbFit>,
    });
  });
  const selectedQ = shown.find((q) => q.id === selected);
  const selectedSlide = slides.find((s) => `s${s.n}` === selected) ?? slides[0];
  const presentation = `/deck/${deck}/present`;

  function openExtension() {
    setPanel("lc"); setView("home"); setPreview(null);
  }

  const reorder = (index: number, length: number, name: string, onMove: (delta: number) => void) => (
    <span className="check-actions">
      <button className="btn btn-secondary" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => onMove(-1)}>↑</button>
      <button className="btn btn-secondary" aria-label={`Move ${name} down`} disabled={index === length - 1} onClick={() => onMove(1)}>↓</button>
    </span>
  );
  const buttons = (text: string, action: () => void) => <button className="btn btn-secondary" onClick={action}>{text}</button>;
  const selectedTemplates = generated[deck].filter((q) => picked.includes(q.id));
  const remaining = drafts.filter((d) => !d.removed);
  const unopened = remaining.filter((d) => !d.opened).length;
  const home = (
    <>
      <p className="check-muted">Built for large, slide-based lectures. Works with any deck you present, including shared ones.</p>
      <p className="sec-label">This deck</p>
      <strong>{title}</strong>
      <p className="check-muted">{taught ? "Taught, " : ""}{active.length} question slides in this deck</p>
      <div className="check-home">
        {buttons("Questions in this deck", () => setView("questions"))}
        {buttons("Generate checkpoint questions", () => setView("generate"))}
        {buttons("Create your own question", () => edit())}
        {buttons("Version history", () => setView("history"))}
        <Link className="btn btn-secondary" href={presentation}>Present with clickers →</Link>
        {summary
          ? <Link className="btn btn-secondary" href={summary}>Post Lecture Metrics →</Link>
          : <button type="button" className="btn btn-secondary" disabled title="Present this deck to see metrics">Post Lecture Metrics →</button>}
      </div>
    </>
  );

  return (
    <SlidesChrome title={title} strip={strip} selected={selected} onSelect={setSelected}
      presentHref={presentation} sidebarOpen={!!panel} onOpenExtension={openExtension} railActive={panel ?? undefined}
      onRail={(key) => {
        if (panel === key) setPanel(null);
        else if (key === "lc") openExtension();
        else setPanel(key as Panel);
      }}
      canvas={<div style={{ width: "100%", maxWidth: 760 }}>
        {selectedQ ? <CheckpointSlideRender cp={selectedQ} status="Responses closed" deckLabel={label} number={placements.find((p) => p.question.id === selectedQ.id)?.number} />
          : <SlideRender slide={selectedSlide} deckLabel={label} illus={is9} />}
      </div>}
      sidebar={<>
        <div className="check-sidebar-title">
          <strong>{panel && panel !== "lc" ? otherPanels[panel][0] : "Lecture Checks"}</strong>
          <button className="btn-text" aria-label="Close side panel" onClick={() => { setPanel(null); setPreview(null); }}>×</button>
        </div>
        <div className={`check-sidebar-body${view === "generate" ? " check-form" : ""}`}>
          {panel && panel !== "lc" ? <p>{otherPanels[panel][1]}</p> : <>
            {view !== "home" && <button className="btn-text" onClick={() => { setView("home"); setPreview(null); }}>← Home</button>}
            {view === "home" && home}
            {view === "questions" && <>
              <h2>Questions in this deck</h2>
              {!active.length && <p className="check-muted">No question slides yet.</p>}
              {active.map((q, i) => <section className="question-card" key={q.id}>
                <button className="check-question-link" onClick={() => setSelected(q.id)}>{q.question}</button>
                <p className="check-muted">{q.recapFrom ? `Recap from ${q.recapFrom}` : `Source: ${q.sourceTitle}`}</p>
                <div className="check-actions">
                  {buttons("Edit", () => edit(q))}
                  {buttons("Remove", () => { saveVersion(active.filter((a) => a.id !== q.id), "Removed question slide"); if (selected === q.id) setSelected("s1"); })}
                  {reorder(i, active.length, q.label, (delta) => saveVersion(move(active, i, delta), "Reordered question slides"))}
                </div>
              </section>)}
              <div className="check-actions">
                {buttons("Create your own question", () => edit())}
                {active.length > 0 && buttons("Remove all checkpoints", () => { saveVersion([], "Removed all question slides"); setSelected("s1"); })}
              </div>
            </>}
            {view === "generate" && is10 && <div className="sol">
              <section>
                <h3>Start of lecture <small>from past lectures</small></h3>
                {visibleStarts.map((item) => {
                  const id = item.choiceId;
                  const checked = starts.some((p) => p.key === item.key);
                  const full = expandedStart === item.key;
                  return <div className="sol-item" key={item.key}>
                    <input type="checkbox" aria-label={`Include ${item.topic}`} checked={checked} onChange={(e) => {
                      const on = e.target.checked;
                      if (!id) setSession((s) => ({ ...s, retention: { ...s.retention, off: !on } }));
                      else {
                        setUnchecked((prev) => {
                          const next = { ...prev };
                          if (on) delete next[id];
                          else next[id] = item.kind;
                          return next;
                        });
                        setSession((s) => ({ ...s, nextChoices: { ...s.nextChoices, [id]: on ? item.kind : "None" as NextChoice } }));
                      }
                    }} />
                    <div><strong>{item.kind}</strong> {item.topic}<div className="plm-sub">{item.sidebar}</div>
                      {(item.kind === "Recap" || full) && <div className="sol-preview">{item.question.question}
                        <div>{item.question.choices?.map((c) => <span key={c.letter} className={c.correct ? "sol-correct" : ""}>
                          {c.letter} {c.text}{c.correct ? " ✓" : ""}{full && c.misconception ? ` (${c.misconception})` : ""}
                        </span>) ?? <span className="sol-correct">{item.question.correctNumber} ✓</span>}</div>
                      </div>}
                      <button className="btn-text" aria-expanded={full} onClick={() => setExpandedStart(full ? null : item.key)}>{full ? "Hide review" : "Review"}</button>
                      {!id && <button className="btn-text" onClick={() => setSession((s) => ({ ...s, retention: { ...s.retention, index: (s.retention.index + 1) % retentionCandidates.length } }))}>Swap</button>}
                    </div><span className="plm-sub">{item.minutes} min</span>
                  </div>;
                })}
              </section>
              <section><h3>Slides to write questions from</h3>
                {templates.map((q) => <label className="sol-slide" key={q.id}>
                  <input type="checkbox" checked={picked.includes(q.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, q.id] : picked.filter((id) => id !== q.id))} />
                  {slides[q.sourceSlides[0] - 1].title} ({q.sourceSlides[0]})
                </label>)}
              </section>
              <section className="sol-total" aria-live="polite">
                <div><strong>Class time</strong><span>about {startTime + selectedTemplates.length} min</span></div>
                <div className="plm-track"><div style={{ width: `${startTime / Math.max(1, startTime + selectedTemplates.length) * 100}%` }} /></div>
                <p className="plm-note">Start of lecture {startTime} min, {selectedTemplates.length} new checkpoints about {selectedTemplates.length} min</p>
              </section>
              <section><button className="btn btn-primary" disabled={!picked.length && !starts.length} onClick={generate}>Generate questions</button>
                <p className="plm-note">You review every question before anything is added to your deck.</p></section>
            </div>}
            {view === "generate" && !is10 && <>
              <section className="question-card check-form-heading">
                <h2>Generate checkpoint questions</h2>
                <p>{title}</p>
                <p className="check-muted">Choose which slides to use. Review and reorder the drafts before inserting them.</p>
              </section>
              <fieldset className="question-card">
                <legend>Which slides should questions come from?</legend>
                {Object.entries(Object.groupBy(templates, (q) => slides[q.sourceSlides[0] - 1].topic ?? "Lecture slides")).map(([topic, questions]) => (
                  <div key={topic}>
                    <p className="sec-label">{topic}</p>
                    {questions?.map((q) => <label className="check-field" key={q.id}>
                      <span><input type="checkbox" checked={picked.includes(q.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, q.id] : picked.filter((id) => id !== q.id))} /> {q.sourceTitle}</span>
                    </label>)}
                  </div>
                ))}
                {is9 && <><p className="sec-label">3 Implementation</p><label><input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} /> Loop version (9)</label></>}
                <p className="check-muted">Questions are added as separate slides. Your original slides are not changed.</p>
              </fieldset>
              <p aria-live="polite">Estimated class time: {selectedTemplates.reduce((n, q) => n + q.minutes, 0)} min</p>
              <div className="check-actions">
                <button className="btn btn-primary" disabled={!picked.length && !loop} onClick={generate}>Generate questions</button>
                <button className="btn-text" onClick={() => { setPicked(defaults()); setLoop(false); }}>Clear form</button>
              </div>
            </>}
            {view === "drafting" && <>
              <h2>Drafting {drafts.length} questions</h2>
              <p aria-live="polite">{count} of {drafts.length} ready</p>
              {buttons("Cancel", () => setView("generate"))}
            </>}
            {view === "review" && <>
              <h2>Review questions</h2>
              <p className="check-muted">AI drafts, review before use. Reordering changes presentation order, not source links.</p>
              {notice && <div className="check-reason">Couldn&apos;t draft a question from Loop version (9): the slide is mostly code with no explanation. <button className="btn-text" onClick={() => setNotice(false)}>Dismiss</button></div>}
              {drafts.map((d, i) => <section className="question-card" key={d.question.id}>
                <strong>{i + 1}. {d.question.label}</strong>
                {d.question.recapFrom && <p className="check-muted">{d.question.sourceTitle}{d.question.retention ? " (Retention check)" : ""}</p>}
                {d.removed ? <p>Removed <button className="btn-text" onClick={() => updateDraft(d.question.id, (item) => ({ ...item, removed: false }))}>Undo</button></p> : <>
                  <details onToggle={(e) => { if (e.currentTarget.open && !d.opened) updateDraft(d.question.id, (item) => ({ ...item, opened: true })); }}>
                    <summary>{d.question.question}</summary>
                    {d.question.kind === "number" ? <p>Correct answer: {d.question.correctNumber}</p> :
                      d.question.choices?.map((c) => <p key={c.letter}>{c.letter}. {c.text} {c.correct ? "✓ Correct" : c.misconception && `(${c.misconception})`}</p>)}
                  </details>
                  <p className="check-muted">{d.opened ? "✓ Opened" : "Not opened"}{d.approved && ", ✓ Approved"}{d.edited && ", Edited"}</p>
                  <div className="check-actions">
                    {buttons("Review", () => edit(d.question, "review"))}
                    {buttons("Approve", () => updateDraft(d.question.id, (item) => ({ ...item, approved: true, opened: true })))}
                    {buttons("Remove", () => updateDraft(d.question.id, (item) => ({ ...item, removed: true })))}
                    {alternates[d.question.id] && is9 && buttons("Regenerate", () => updateDraft(d.question.id, (item) => ({ ...item, question: alternates[item.question.id], opened: false, approved: false, edited: false })))}
                    {reorder(i, drafts.length, d.question.label, (delta) => setDrafts(move(drafts, i, delta)))}
                  </div>
                </>}
              </section>)}
              <div className="check-actions">
                {buttons("Create your own question", () => edit(undefined, "review"))}
                <button className="btn btn-primary" disabled={!remaining.length} onClick={() => unopened ? setWarning(true) : insert()}>Approve all and insert</button>
              </div>
              <p className="check-muted">{remaining.length - unopened} of {remaining.length} reviewed. Source links stay with each question.</p>
              {warning && <div className="check-reason">{unopened} not opened yet. <button className="btn-text" onClick={insert}>Insert anyway</button><button className="btn-text" onClick={() => setWarning(false)}>Go back</button></div>}
            </>}
            {view === "edit" && editor && <>
              <h2>{active.some((q) => q.id === editor.id) || drafts.some((d) => d.question.id === editor.id) ? `Review ${editor.label}` : "Create your own question"}</h2>
              <form className="check-editor" onSubmit={(e) => { e.preventDefault(); saveEdit(); }}>
                <label className="check-field">Question text<textarea value={editor.question} onChange={(e) => setEditor({ ...editor, question: e.target.value })} /></label>
                {!generated[deck].some((q) => q.id === editor.id) && !editor.recapFrom && <>
                  <label className="check-field">Source slide<select value={editor.sourceSlides[0]} onChange={(e) => {
                    const slide = slides.find((s) => s.n === Number(e.target.value))!;
                    setEditor({ ...editor, sourceSlides: [slide.n], sourceTitle: slide.title, afterLabel: `After ${slide.title}` });
                  }}>{slides.map((s) => <option key={s.n} value={s.n}>{s.n}. {s.title}</option>)}</select></label>
                  <label className="check-field">Answer type<select value={editor.kind} onChange={(e) => setEditor({ ...editor, kind: e.target.value === "number" ? "number" : "mc" })}><option value="mc">Multiple choice</option><option value="number">Number answer</option></select></label>
                </>}
                {editor.kind === "number" ? <label className="check-field">Correct number<input inputMode="numeric" pattern="[0-9]{1,9}" value={numeric} onChange={(e) => setNumeric(e.target.value)} /></label> :
                  <fieldset className="question-card"><legend>Answers, with the correct one selected</legend>
                    {editor.choices?.map((c) => <div className="check-field" key={c.letter}>
                      <label><input type="radio" name="correct-choice" checked={!!c.correct} onChange={() => setEditor({ ...editor, choices: editor.choices?.map((choice) => ({ ...choice, correct: choice.letter === c.letter })) })} /> {c.letter}</label>
                      <input aria-label={`Answer ${c.letter}`} value={c.text} onChange={(e) => setEditor({ ...editor, choices: editor.choices?.map((choice) => choice.letter === c.letter ? { ...choice, text: e.target.value } : choice) })} />
                      {editor.id === "q1" && c.letter === "B" && <span className="check-muted">{c.text === "100" ? c.checkFlag : "was 100"}</span>}
                      {!c.correct && <>
                        <input aria-label={`Misconception for ${c.letter}`} placeholder="Misconception this choice catches" value={c.misconception ?? ""} onChange={(e) => setEditor({ ...editor, choices: editor.choices?.map((choice) => choice.letter === c.letter ? { ...choice, misconception: e.target.value } : choice) })} />
                        {!c.misconception?.trim() && <span className="check-muted">No misconception attached.</span>}
                      </>}
                    </div>)}
                  </fieldset>}
                <label className="check-field">Why (shown when results are revealed)<input value={editor.why ?? ""} onChange={(e) => setEditor({ ...editor, why: e.target.value })} /></label>
                <div className="check-actions"><button className="btn btn-primary" disabled={!editorValid} type="submit">Save changes</button><button type="button" className="btn-text" onClick={() => setView(returnTo)}>Cancel</button></div>
              </form>
            </>}
            {view === "history" && <>
              <h2>Version history</h2>
              <p className="check-muted">Open a saved version to preview its question slides. Restoring it keeps your other versions and does not change class metrics.</p>
              {history.map((version, i) => <section className="question-card" key={history.length - i}>
                <strong>{i === 0 ? "Current version" : `Version ${history.length - i}`}: {version.label}</strong>
                <p>{version.questions.length} question slides</p>
                {buttons(preview === i ? "Close preview" : "Open version", () => { setPreview(preview === i ? null : i); setSelected(version.questions[0]?.id ?? "s1"); })}
                {preview === i && <>
                  <ol>{version.questions.map((q) => <li key={q.id}><button className="btn-text" onClick={() => setSelected(q.id)}>{q.question}</button></li>)}</ol>
                  {i > 0 && buttons("Restore this version", () => { saveVersion(version.questions, `Restored version ${history.length - i}`); setView("questions"); })}
                </>}
              </section>)}
            </>}
            {view === "ready" && <>
              <h2>Ready for class</h2>
              <p>{active.length} question slides in {title}</p>
              <div className="check-home">
                {buttons("Questions in this deck", () => setView("questions"))}
                {undoQuestions && buttons("Undo insert", () => { saveVersion(undoQuestions, "Undid question insertion"); setUndoQuestions(null); setView("review"); })}
                <Link className="btn btn-primary" href={presentation}>Start presenting →</Link>
              </div>
            </>}
          </>}
        </div>
      </>}
    />
  );
}
