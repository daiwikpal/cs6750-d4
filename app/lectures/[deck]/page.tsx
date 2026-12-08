"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { PlatformChrome } from "@/components/PlatformChrome";
import { ResultsTable, SlideRender } from "@/components/Slides";
import { SendToTas } from "@/components/SendToTas";
import { useSession } from "@/components/Session";
import { deckFooter, decks } from "@/data/questions";
import { BUDGET_MINUTES, choiceMinutes, isMetricsDeck, lectureMetrics, pct, signal, type MetricsDeck, type QuestionResult, type SectionId } from "@/data/metrics";
import { nextOptions, startItems, type QuestionId } from "@/data/start-of-lecture";

type Query = Promise<{ section?: string; slide?: string }>;

export default function MetricsPage({ params, searchParams }: { params: Promise<{ deck: string }>; searchParams: Query }) {
  const { deck } = use(params);
  const query = use(searchParams);
  if (!isMetricsDeck(deck)) notFound();
  const section = query.section === "b" ? "b" : "a";
  const question = lectureMetrics[deck].sections[section].questions.find((q) => q.slide === Number(query.slide));
  return <PlatformChrome><main className="plm">
    {question ? <SlideDetail key={`${deck}:${section}:${question.id}`} deck={deck} section={section} question={question} />
      : <Overview deck={deck} section={section} />}
  </main></PlatformChrome>;
}

function Choices({ id }: { id: QuestionId }) {
  const { session, setSession } = useSession();
  return <div className="plm-choices" role="group" aria-label={`For Lecture 10: ${id.toUpperCase()}`}>
    {nextOptions.map((choice) => <button key={choice} type="button" aria-pressed={session.nextChoices[id] === choice}
      onClick={() => setSession((s) => ({ ...s, nextChoices: { ...s.nextChoices, [id]: choice } }))}>
      {choice}{choiceMinutes[choice] ? ` ${choiceMinutes[choice]}m` : ""}
    </button>)}
  </div>;
}

function wrongKey(question: QuestionResult) {
  return question.segments.reduce<{ key: string; count: number }>((best, item) =>
    !item.correct && item.key !== "NS" && item.count > best.count ? item : best, { key: "", count: 0 }).key;
}

function Label({ deck, question, edit = false }: { deck: MetricsDeck; question: QuestionResult; edit?: boolean }) {
  const { session, setSession } = useSession();
  const [draft, setDraft] = useState<string | null>(null);
  const key = `${deck}:${question.id}`;
  const value = session.labels[key] ?? question.misconception.label;
  return <div className="plm-label">
    <span>{value}</span> <span className="plm-tag">{session.labels[key] ? "Edited by you" : question.misconception.source}</span>
    {edit && draft === null && <button type="button" className="btn-text" onClick={() => setDraft(value)}>Edit label</button>}
    {draft !== null && <form onSubmit={(e) => {
      e.preventDefault();
      if (!draft.trim()) return;
      setSession((s) => ({ ...s, labels: { ...s.labels, [key]: draft.trim() } }));
      setDraft(null);
    }}>
      <input aria-label="Misconception label" value={draft} autoFocus onChange={(e) => setDraft(e.target.value)} />
      <button className="btn btn-secondary">Save label</button>
      <button type="button" className="btn-text" onClick={() => setDraft(null)}>Cancel</button>
    </form>}
  </div>;
}

function Signal({ question, signed }: { question: QuestionResult; signed: number }) {
  const state = signal(question.answered, signed);
  return <div className={`plm-signal ${state}`} title={`${state[0].toUpperCase()}${state.slice(1)} signal`}>{state === "weak" ? "○" : "●"} {question.answered} of {signed} answered</div>;
}

function Overview({ deck, section }: { deck: MetricsDeck; section: SectionId }) {
  const { session } = useSession();
  const router = useRouter();
  const metrics = lectureMetrics[deck];
  const data = metrics.sections[section];
  const plan = metrics.nextLecture ? startItems(session) : [];
  const retention = data.retention ?? (deck === "lecture-9" ? metrics.sections.a.retention : null);
  const time = plan.reduce((n, item) => n + item.minutes, 0);
  const answered = data.questions.reduce((n, q) => n + q.answered, 0);
  const correct = data.questions.reduce((n, q) => n + q.correct, 0);
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [deck, section]);
  return <>
    <Link className="plm-link" href="/">← All lectures</Link>
    <header className="plm-top">
      <div><h1>{metrics.title}</h1><div className="plm-meta"><span>{data.date}</span><span>{data.signedIn} students signed in</span></div></div>
      <div className="plm-actions">
        <select aria-label="Section" value={section} onChange={(e) => router.replace(`/lectures/${deck}?section=${e.target.value}`, { scroll: false })}>
          <option value="a">Section A</option><option value="b">Section B</option>
        </select>
        {metrics.nextLecture && <SendToTas key={section} section={section} />}
      </div>
    </header>
    <section><h2>Summary</h2>
      <dl className="plm-stats">{[
        ["Answered", `${pct(answered, data.questions.length * data.signedIn)}%`],
        ["Correct", `${pct(correct, answered)}%`],
        ["Time on questions", data.timeOnQuestions],
      ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </section>
    <section><h2>Questions</h2>
      <div className={`plm-questions ${metrics.nextLecture ? "" : "historical"}`}>
        <div className="plm-qhead"><span>Question</span><span>Answers</span><span>Correct</span>{metrics.nextLecture && <span>For Lecture 10</span>}</div>
        {data.questions.map((q) => {
          const href = `/lectures/${deck}?section=${section}&slide=${q.slide}`;
          const mostWrong = wrongKey(q);
          const weak = signal(q.answered, data.signedIn) === "weak";
          return <div className="plm-qrow" id={q.id} key={q.id} onClick={(e) => {
            if (!(e.target as Element).closest("button,a")) router.push(href);
          }}>
            <div><strong>{q.id.toUpperCase()}</strong> <Link className="plm-link" href={href}>Slide {q.slide}</Link>
              <div className="plm-sub">{decks[deck][q.slide - 1].title}</div><Signal question={q} signed={data.signedIn} /></div>
            <div><div className="plm-answer-bar" aria-label="Answer distribution">
              {q.segments.filter((item) => item.count > 0).map((item) => {
                const ratio = item.count / q.answered;
                return <span key={item.key} className={item.correct ? "correct" : item.key === mostWrong ? "wrong" : item.key === "NS" ? "unsure" : ""}
                  title={`${item.label}: ${item.count} ${item.count === 1 ? "student" : "students"}`} style={{ width: `${ratio * 100}%` }}>
                  {ratio >= 0.1 ? item.label : ""}
                </span>;
              })}
            </div><Label deck={deck} question={q} /></div>
            <strong className={`plm-pct${weak ? " dim" : ""}`} title={`${q.correct} of ${q.answered}`}>{pct(q.correct, q.answered)}%</strong>
            {metrics.nextLecture && <Choices id={q.id as QuestionId} />}
          </div>;
        })}
      </div>
      {metrics.nextLecture && <p className="plm-note">Choices apply to Lecture 10 in both sections.</p>}
    </section>
    {metrics.nextLecture && <section><h2>Next lecture</h2>
      <div className={`plm-budget${time > BUDGET_MINUTES ? " over" : ""}`}>
        <div className="plm-track"><div style={{ width: `${Math.min(100, time / BUDGET_MINUTES * 100)}%` }} /></div>
        <span aria-live="polite">{time} of {BUDGET_MINUTES} min used</span>
      </div>
      {plan.map((item) => <div className="plm-plan-row" key={item.key}>
        <strong>{item.kind}</strong><div>{item.choiceId && `${item.choiceId.toUpperCase()} `}{item.topic} <span>{item.description}</span></div><span>{item.minutes} min</span>
      </div>)}
      <div className="plm-open"><Link className="btn btn-primary" href="/deck/lecture-10?from=lecture-9">Open Lecture 10</Link></div>
    </section>}
    <div className="plm-pair">
      <section id="retention"><h2>Retention</h2>
        {retention ? <>
          <div className="plm-sub">{retention.topic}{!data.retention && <span> (Section A)</span>}</div>
          <div className="plm-ret-bars">{retention.points.map((p, i) => {
            const value = pct(p.correct, p.answered);
            return <div key={p.lecture}><span>{value}%</span><div style={{ height: value * 0.56, background: i === 0 ? "#D1D5DB" : value >= 75 ? "var(--green)" : "var(--amber)" }} /><span>{p.lecture}</span></div>;
          })}</div>
        </> : <p className="plm-sub">No topics were rechecked at the start of this lecture.</p>}
        <Link className="plm-link" href="/?course=cs1301&tab=retention">See all topics</Link>
      </section>
      <section><h2>Students</h2><strong className="plm-big">{data.students.length}</strong><div className="plm-sub">may want a check-in</div>
        <p><Link className="plm-link" href={`/lectures/${deck}/students?section=${section}`}>View list</Link></p></section>
    </div>
  </>;
}

function SlideDetail({ deck, section, question }: { deck: MetricsDeck; section: SectionId; question: QuestionResult }) {
  const { session, setSession } = useSession();
  const [note, setNote] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const slide = decks[deck][question.slide - 1];
  const mostWrong = wrongKey(question);
  const rows = question.segments.map((s) => ({
    key: s.key, label: question.kind === "mc" && /^[A-D]$/.test(s.key) ? s.key : "",
    text: question.kind === "mc" && /^[A-D]$/.test(s.key) ? s.label.slice(2) : s.label,
    count: s.count, correct: s.correct, amber: s.key === mostWrong,
  }));
  return <>
    <Link className="plm-link" href={`/lectures/${deck}?section=${section}#${question.id}`}>← {lectureMetrics[deck].title}</Link>
    <header className="plm-top"><div><h1>{slide.title}</h1><div className="plm-meta">Slide {slide.n}</div></div>
      <Link className="plm-link" href={`/open/${deck}`}>Open in Google Slides ↗</Link></header>
    <div className="plm-detail">
      <SlideRender slide={slide} deckLabel={deckFooter(deck)} illus={deck === "lecture-9"} />
      <section><h2>{question.id.toUpperCase()} results</h2><strong>{question.question}</strong>
        <Signal question={question} signed={lectureMetrics[deck].sections[section].signedIn} />
        <ResultsTable rows={rows} max={Math.max(1, ...rows.map((r) => r.count))} small />
        <Label deck={deck} question={question} edit />
        {question.kind === "mc" && rows.filter((r) => r.label && !r.count).map((r) => <p key={r.key} className="plm-note">No one chose {r.label}. Consider replacing it.</p>)}
        {deck === "lecture-9" && <div className="plm-label"><strong>For Lecture 10 </strong><Choices id={question.id as QuestionId} /></div>}
        <div className="plm-revision">
          {note === null ? <button className="btn btn-secondary" onClick={() => {
            setSaved(false); setNote(session.notes.find((n) => n.deck === deck && n.slide === slide.n)?.text ?? "");
          }}>Mark for revision</button> : <form onSubmit={(e) => {
            e.preventDefault();
            if (!note.trim()) return;
            setSession((s) => ({ ...s, notes: [...s.notes.filter((n) => n.deck !== deck || n.slide !== slide.n), { deck, slide: slide.n, text: note.trim() }] }));
            setNote(null); setSaved(true);
          }}>
            <label>Your note<textarea value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <button className="btn btn-secondary">Save note</button>
          </form>}
          {saved && <span className="plm-saved" role="status">✓ Note saved.</span>}
        </div>
      </section>
    </div>
  </>;
}
