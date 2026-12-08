"use client";

import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MetricsLayout, type MetricsTab } from "@/components/MetricsLayout";
import { PlatformChrome } from "@/components/PlatformChrome";
import { SlideRender, SlideThumbFit } from "@/components/Slides";
import { useSession } from "@/components/Session";
import { deckFooter, decks, isDeck } from "@/data/questions";
import { signal } from "@/data/metrics";

const pct = (n: number, d: number) => (d ? `${Math.round((n / d) * 100)}%` : "—");

export default function RunMetrics({ params }: { params: Promise<{ deck: string; run: string }> }) {
  const { deck, run: runId } = use(params);
  if (!isDeck(deck)) notFound();
  const { session } = useSession();
  const [tab, setTab] = useState<MetricsTab>("Content");
  const [selected, setSelected] = useState(1);
  const slides = decks[deck];
  const run = session.runs[deck]?.find((r) => r.id === runId);
  if (!run) {
    return (
      <PlatformChrome>
        <main className="metrics-layout">
          <Link href="/">← All lectures</Link>
          <div className="library-empty">This session isn&apos;t available in this browser tab.</div>
        </main>
      </PlatformChrome>
    );
  }
  const asked = run.results.filter((r) => r.asked);
  const forSlide = (n: number) => asked.filter((r) => r.question.recapFrom ? n === 1 : r.question.sourceSlides.includes(n));
  const weak = (r: (typeof asked)[number]) => signal(r.answered, run.signedIn) === "weak";
  const selectedResults = forSlide(selected);

  return (
    <PlatformChrome>
      <MetricsLayout title={slides[0].title} date={run.endedAt} tab={tab} onTab={setTab}
        sidebar={tab === "Content" ? <>
          <h2>{slides[selected - 1].title} ({selected})</h2>
          {selectedResults.length ? selectedResults.map((r) => (
            <div key={r.question.id} id={r.question.id} className={weak(r) ? "metrics-note" : "question-card"}>
              <strong>{r.question.label}</strong>
              <p>{r.question.question}</p>
              <p className={`plm-signal${weak(r) ? " weak" : ""}`}>{weak(r) ? "○" : "●"} {r.answered} of {run.signedIn} answered</p>
              <p className={`plm-pct${weak(r) ? " dim" : ""}`}>{r.correct} of {r.answered} correct ({pct(r.correct, r.answered)})</p>
              <table className="history-table"><tbody>{r.rows.map((row) => (
                <tr key={row.text}><td>{row.text}{row.correct ? " ✓" : ""}</td><td>{row.count}</td></tr>
              ))}</tbody></table>
            </div>
          )) : <p>No checkpoint results for this slide.</p>}
        </> : <>
          <h2>Session overview</h2>
          <p>{run.signedIn} of {run.classSize} clickers signed in</p>
          <p>{asked.length} of {run.results.length} questions asked, {run.revisits} revisit{run.revisits === 1 ? "" : "s"}</p>
          {tab === "Students" && <p className="check-muted">Individual answers are shown only as class totals.</p>}
        </>}>
        {tab === "Content" && <div className="metrics-slide-grid">
          {slides.map((slide) => {
            const rs = forSlide(slide.n);
            const status = rs.some(weak) ? "weak" : "";
            return <button key={slide.n} type="button" className={`history-slide ${status}`} aria-label={`${slide.n}. ${slide.title}`} aria-pressed={selected === slide.n} onClick={() => setSelected(slide.n)}>
              <span className="metrics-slide-number">{slide.n}</span>
              <div className="history-thumbnail"><SlideThumbFit><SlideRender slide={slide} deckLabel={deckFooter(deck)} /></SlideThumbFit></div>
              {rs.map((r) => <span key={r.question.id} className="metrics-slide-tag">{weak(r) ? "Weak signal" : `${r.correct} of ${r.answered} correct`}</span>)}
            </button>;
          })}
        </div>}
        {tab !== "Content" && <>
          <h2>{tab === "Lecture" ? "Question by question" : "Student participation"}</h2>
          <table className="history-table">
            <thead><tr><th scope="col">Question</th><th scope="col">Answered</th>{tab === "Lecture" ? <th scope="col">Correct</th> : <th scope="col">Didn&apos;t answer</th>}<th scope="col">Not sure</th></tr></thead>
            <tbody>{run.results.map((r) => (
              <tr key={r.question.id}>
                <th scope="row">{r.question.label}: {r.question.sourceTitle}</th>
                {r.asked ? <>
                  <td className={`plm-signal${weak(r) ? " weak" : ""}`}>{weak(r) ? "○" : "●"} {r.answered} of {run.signedIn}</td>
                  <td className={tab === "Lecture" && weak(r) ? "plm-pct dim" : ""}>{tab === "Lecture" ? `${r.correct} of ${r.answered} (${pct(r.correct, r.answered)})` : Math.max(0, run.signedIn - r.answered)}</td>
                  <td>{r.unsure}</td>
                </> : <td colSpan={3} className="check-muted">Not asked</td>}
              </tr>
            ))}</tbody>
          </table>
        </>}
      </MetricsLayout>
    </PlatformChrome>
  );
}
