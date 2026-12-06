"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ResultsTable, ResultRow, SlideRender, SlideThumbFit } from "@/components/Slides";
import { PlatformChrome } from "@/components/PlatformChrome";
import { lecture9 } from "@/data/decks";
import { studentsTabRows } from "@/data/roster";
import { useSession } from "@/components/Session";
import { MetricsLayout, metricsTabs } from "@/components/MetricsLayout";

type Tab = "content" | "lecture" | "students";

const tagStyle = (kind: "amber" | "green" | "grey"): React.CSSProperties => ({
  display: "inline-block", fontSize: 10, fontWeight: 700, borderRadius: 2, padding: "2px 6px", marginTop: 3,
  background: kind === "amber" ? "var(--amber-soft)" : kind === "green" ? "var(--green-soft)" : "var(--surface)",
  color: kind === "amber" ? "var(--amber)" : kind === "green" ? "var(--green)" : "var(--muted)",
});

const box: React.CSSProperties = { background: "var(--amber-soft)", borderRadius: 4, padding: "10px 12px", marginBottom: 10, fontSize: 12 };
const h15: React.CSSProperties = { fontWeight: 700, fontSize: 15, marginBottom: 10 };

export default function SummaryPage() {
  const { session, setSession, ensure, seedClassRun } = useSession();
  const [tab, setTab] = useState<Tab>("content");
  const [openSlide, setOpenSlide] = useState<number | null>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [timeline, setTimeline] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [q2Added, setQ2Added] = useState(false);
  const [takeawayDone, setTakeawayDone] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (ensure("summary-mounted") && !session.classRun && !session.classEnded) seedClassRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const st = session.itemStatus;
  const asked = (id: string) => st[id as keyof typeof st] === "asked" || !session.classRun;

  const q1Rows: ResultRow[] = [
    { key: "A", label: "A", text: "20", count: 18, correct: true },
    { key: "B", label: "B", text: session.q1BFixed || !session.classRun ? "1,000" : "100", count: 4 },
    { key: "C", label: "C", text: "500,000", count: 20, amber: true },
    { key: "D", label: "D", text: "1,000,000", count: 2 },
    { key: "NS", label: "", text: "Not sure", count: 4 },
  ];
  const q3Rows: ResultRow[] = [
    { key: "A", label: "A", text: "Recursive", count: 22, correct: true },
    { key: "B", label: "B", text: "Iterative", count: 6, amber: true },
    { key: "C", label: "C", text: "They use the same", count: 3 },
    { key: "D", label: "D", text: "It depends on the list size", count: 0 },
    { key: "NS", label: "", text: "Not sure", count: 0 },
  ];

  const slideTag = (n: number): { text: string; kind: "amber" | "green" | "grey" } | null => {
    const greyFor = (id: "q1" | "q2" | "q3") =>
      st[id] === "skipped" ? { text: "Skipped", kind: "grey" as const } : st[id] === "not-asked" ? { text: "Not asked", kind: "grey" as const } : null;
    if (n === 5) return greyFor("q1") ?? { text: "", kind: "amber" };
    if (n === 6) return greyFor("q1") ?? { text: "18 of 48 correct", kind: "amber" };
    if (n === 7) return greyFor("q2") ?? { text: "33 of 50 correct", kind: "green" };
    if (n === 13) return greyFor("q3") ?? { text: "22 of 31 correct", kind: "amber" };
    return null;
  };

  const openSlideBtn = (slide: number) => (
    <button
      className="btn btn-secondary" style={{ minHeight: 30, padding: "4px 12px", fontSize: 12 }}
      onClick={() => { setOpenSlide(slide); setNoteOpen(false); setNoteSaved(false); setNoteDraft(slide === 13 ? "Add a picture of the call stack growing. Students think the call stack uses no memory." : "Add a picture of the list halving several times. Students read half as halving once."); }}
    >
      Open slide
    </button>
  );

  const weakBox = (slide: number, title: string, line1: string, line2: string, cpId: "q1" | "q3") => (
    <div key={slide} style={{ ...box }}>
      <div style={{ fontWeight: 700 }}>{title} ({slide})</div>
      <div style={{ margin: "4px 0" }}>{line1}</div>
      <div style={{ color: "var(--amber)" }}><strong>Recap rationale: </strong>{line2}</div>
      {cpId === "q1" && session.revisitDone && <div style={{ color: "var(--muted)", marginTop: 2 }}>Revisited in class.</div>}
      {session.recapAdds.includes(slide) ? (
        <div style={{ fontSize: 12, marginTop: 6, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span>
            <span style={{ color: "var(--green)", fontWeight: 700 }}>✓ In Lecture 10 recap · It will be waiting when you open Lecture 10.</span>{" "}
            <Link href="/open/lecture-10">Open Lecture 10</Link> ·{" "}
            <button className="btn-text" onClick={() => setSession((s) => ({ ...s, recapAdds: s.recapAdds.filter((x) => x !== slide) }))}>Undo</button>
          </span>
          {openSlideBtn(slide)}
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button className="btn btn-primary" style={{ minHeight: 30, padding: "4px 12px", fontSize: 12 }} onClick={() => setSession((s) => ({ ...s, recapAdds: [...s.recapAdds, slide] }))}>
            Add to Lecture 10 recap
          </button>
          {openSlideBtn(slide)}
        </div>
      )}
    </div>
  );

  const exportCsv = () => {
    const csv = "Student ID,Answered,Correct,Not sure,Pattern,Past 3 lectures\n" + studentsTabRows.map((r) => `${r.id},${r.answered},${r.correct},${r.notSure},"${r.pattern}",${r.past}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "lecture-9-check-in-list.csv";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // ---- Open slide view (platform layout) ----
  if (openSlide != null) {
    const sl = lecture9.find((x) => x.n === openSlide)!;
    const rows = openSlide === 13 ? q3Rows : q1Rows;
    const max = Math.max(...rows.map((r) => r.count));
    const cpLabel = openSlide === 13 ? "Checkpoint 3 results" : "Checkpoint 1 results";
    return (
      <PlatformChrome>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "18px 20px" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 14 }}>
            <Link href="/lectures/lecture-9" onClick={(e) => { e.preventDefault(); setOpenSlide(null); }} style={{ fontSize: 12 }}>← Back to summary</Link>
            <span style={{ fontSize: 15, fontWeight: 700 }}>{sl.title.replace("Binary search: ", "")} ({openSlide})</span>
            <span style={{ marginLeft: "auto" }}><Link href="/open/lecture-9" style={{ fontSize: 12 }}>Open in Google Slides ↗</Link></span>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ flex: 1.5, position: "relative", minWidth: 0 }}>
              <SlideRender slide={sl} deckLabel="CS 1301 · Lecture 9 · Dr. Amanda Smith" illus />
              <div style={{ position: "absolute", top: 36, right: 16, width: 190, background: "var(--amber-soft)", border: "1px solid var(--amber)", borderRadius: 4, fontSize: 11, color: "var(--amber)", padding: "8px 10px", fontWeight: 700 }}>
                After this slide, {openSlide === 13 ? "6 of 31 students answered Iterative" : "20 of 48 students answered 500,000"}
              </div>
            </div>
            <div style={{ flex: 1, background: "var(--white)", border: "1px solid var(--line)", borderRadius: 4, padding: 14, fontSize: 13 }}>
              <div style={{ fontSize: 12, marginBottom: 6 }}>{cpLabel}</div>
              <ResultsTable rows={rows} max={max} small />
              <div style={{ background: "var(--amber-soft)", fontSize: 11, padding: "6px 8px", borderRadius: 4, margin: "8px 0" }}>
                Likely misconception: {openSlide === 13 ? "the call stack uses no memory." : "halving once, not repeatedly."}
                {openSlide !== 13 && session.revisitDone ? " Revisited in class." : ""}
              </div>
              <p style={{ fontSize: 12, color: "var(--muted)" }}>This topic may need more explanation or a clearer picture.</p>
              {session.recapAdds.includes(openSlide) ? (
                <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 700, marginBottom: 8 }}>✓ In Lecture 10 recap · <button className="btn-text" onClick={() => setSession((s) => ({ ...s, recapAdds: s.recapAdds.filter((x) => x !== openSlide) }))}>Undo</button></div>
              ) : (
                <button className="btn btn-primary" style={{ width: "100%", marginBottom: 8 }} onClick={() => setSession((s) => ({ ...s, recapAdds: [...s.recapAdds, openSlide] }))}>
                  Add to Lecture 10 recap
                </button>
              )}
              {!noteOpen ? (
                <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 8 }} onClick={() => { setNoteOpen(true); setNoteSaved(false); }}>Mark for revision</button>
              ) : (
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, margin: "8px 0 4px" }}>Your note</div>
                  <textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    style={{ width: "100%", fontFamily: "inherit", fontSize: 12, border: "1px solid var(--line)", borderRadius: 4, padding: 8, minHeight: 60 }}
                  />
                  {noteSaved && <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 700, margin: "6px 0" }}>✓ Note saved. It will show the next time you open this deck.</div>}
                  <button
                    className="btn btn-primary" style={{ width: "100%", marginTop: 8, marginBottom: 8 }}
                    onClick={() => {
                      setSession((s) => ({ ...s, notes: s.notes.some((n) => n.slide === openSlide) ? s.notes.map((n) => (n.slide === openSlide ? { ...n, text: noteDraft } : n)) : [...s.notes, { slide: openSlide, text: noteDraft }] }));
                      setNoteSaved(true);
                    }}
                  >
                    Save note
                  </button>
                </>
              )}
              <button className="btn btn-secondary" style={{ width: "100%" }} onClick={() => setOpenSlide(null)}>Back to summary</button>
            </div>
          </div>
        </div>
      </PlatformChrome>
    );
  }

  const th: React.CSSProperties = { padding: "5px 8px", fontWeight: 700, textAlign: "left", borderBottom: "1px solid var(--line)", fontSize: 12 };
  const tc: React.CSSProperties = { padding: "5px 8px", borderBottom: "1px solid var(--line)", fontSize: 12 };
  const barList = (rows: { label: string; v: number; max: number; amber?: boolean; note?: string }[]) => (
    <div style={{ fontSize: 12 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ width: 70, color: "var(--ink)" }}>{r.label}</span>
          <span style={{ width: 150, background: "var(--track)", height: 10, display: "inline-block" }}>
            <span style={{ display: "block", height: "100%", width: `${(r.v / r.max) * 100}%`, background: r.amber ? "var(--amber)" : "var(--line)" }} />
          </span>
          <span style={{ color: r.amber ? "var(--amber)" : "var(--ink)", fontWeight: r.amber ? 700 : 400 }}>{r.note ?? r.v}</span>
        </div>
      ))}
    </div>
  );

  return (
    <PlatformChrome>
      <MetricsLayout title="Lecture 9: Binary Search · Section A" date="Nov 11 · 9:30 AM"
        backHref="/lectures/lecture-9/sessions" backLabel="← Sessions"
        tab={metricsTabs[tab === "content" ? 0 : tab === "lecture" ? 1 : 2]}
        onTab={(name) => setTab(name.toLowerCase() as Tab)}
        children={<>
            {tab === "content" && (
              <div className="metrics-slide-grid">
                {lecture9.map((s) => {
                  const tag = slideTag(s.n);
                  return (
                    <div key={s.n}>
                      <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 2 }}>{s.n}</div>
                      <div style={{ border: `1.5px solid ${tag ? (tag.kind === "amber" ? "var(--amber)" : tag.kind === "green" ? "var(--green)" : "var(--line)") : "var(--line)"}`, background: tag && tag.kind !== "grey" ? (tag.kind === "amber" ? "var(--amber-soft)" : "var(--green-soft)") : "var(--white)" }}>
                        <ScaledSlide slide={s} />
                      </div>
                      {tag && tag.text && <span style={tagStyle(tag.kind)}>{tag.text}</span>}
                    </div>
                  );
                })}
              </div>
            )}
            {tab === "lecture" && (
              <div>
                <div style={h15}>What stands out</div>
                <div style={box}>
                  <div style={{ margin: "0 0 6px" }}>Participation dropped at Q3: 31 of 52 answered, after 22 minutes with no question (slides 8–13).</div>
                  {takeawayDone[10] ? (
                    <div style={{ color: "var(--green)", fontWeight: 700 }}>✓ Note added to slide 10 for next time</div>
                  ) : (
                    <button className="btn btn-secondary" style={{ marginTop: 4, fontSize: 12, minHeight: 30 }} onClick={() => { setTakeawayDone((m) => ({ ...m, 10: true })); setSession((s) => ({ ...s, notes: [...s.notes, { slide: 10, text: "Add a question near slide 10: 22-minute stretch without a question." }] })); }}>
                      Add a question near slide 10
                    </button>
                  )}
                </div>
                <div style={box}>
                  <div style={{ margin: "0 0 6px" }}>Q3 came 7 minutes before the end, when students may be packing up.</div>
                  {takeawayDone[13] ? (
                    <div style={{ color: "var(--green)", fontWeight: 700 }}>✓ Note added to slide 13 for next time</div>
                  ) : (
                    <button className="btn btn-secondary" style={{ marginTop: 4, fontSize: 12, minHeight: 30 }} onClick={() => { setTakeawayDone((m) => ({ ...m, 13: true })); setSession((s) => ({ ...s, notes: [...s.notes, { slide: 13, text: "Move Q3 earlier in the lecture." }] })); }}>
                      Move Q3 earlier
                    </button>
                  )}
                </div>

                <div style={{ ...h15, margin: "16px 0 8px" }}>Question by question</div>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      {["Question", "Topic", "Answered", "Not sure", "Didn't answer", "Not connected", "Correct", "Median time to answer"].map((h) => <th key={h} style={th}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { q: "Q1", t: "Why it's fast", a: 48, ns: 4, na: 4, nc: 0, c: "18 of 48 (38%)", mt: "0:48", lowC: true },
                      { q: "Q2", t: "Worked example", a: 50, ns: 2, na: 2, nc: 0, c: "33 of 50 (66%)", mt: "1:05" },
                      { q: "Q3", t: "Recursive vs iterative", a: 31, ns: 0, na: 19, nc: 2, c: "22 of 31 (71%)", mt: "1:31", lowA: true },
                    ].map((r) => (
                      <tr key={r.q}>
                        <td style={{ ...tc, fontWeight: 700 }}>{r.q}</td>
                        <td style={tc}>{r.t}</td>
                        <td style={tc}>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                            <span style={{ width: 46, height: 8, background: "var(--track)", display: "inline-block" }}>
                              <span style={{ display: "block", height: "100%", width: `${(r.a / 52) * 100}%`, background: r.lowA ? "var(--amber)" : "var(--line)" }} />
                            </span>
                            <span style={r.lowA ? { color: "var(--amber)", fontWeight: 700 } : undefined}>{r.a}{r.lowA ? " lowest" : ""}</span>
                          </span>
                        </td>
                        <td style={tc}>{r.ns}</td>
                        <td style={tc}>{r.na}</td>
                        <td style={tc}>{r.nc}</td>
                        <td style={{ ...tc, ...(r.lowC ? { color: "var(--amber)", fontWeight: 700 } : {}) }}>{r.c}{r.lowC ? " lowest" : ""}</td>
                        <td style={tc}>{r.mt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ ...h15, margin: "16px 0 8px" }}>Across the term</div>
                <div style={{ fontSize: 12, marginBottom: 4 }}>Answered the last question of the lecture</div>
                {barList([
                  { label: "Lecture 6", v: 47, max: 52, note: "47 of 52 (90%)" },
                  { label: "Lecture 7", v: 45, max: 52, note: "45 of 52 (87%)" },
                  { label: "Lecture 9", v: 31, max: 52, amber: true, note: "31 of 52 (60%) · lowest this term" },
                ])}

                <button className="btn-text" style={{ marginTop: 12 }} onClick={() => setTimeline((t) => !t)} aria-expanded={timeline}>
                  {timeline ? "Hide full timeline ▴" : "See full timeline ▾"}
                </button>
                {timeline && (
                  <div className="fade-in" style={{ marginTop: 10 }}>
                    <div style={{ fontWeight: 700, fontSize: 13, margin: "4px 0 8px" }}>Minutes spent on each part of the lecture</div>
                    <div style={{ display: "flex", border: "1px solid var(--ink)" }}>
                      {[
                        { l: "1 · The search problem\n(1–3) · 10 min", w: 10, bg: "var(--white)" },
                        { l: "2 · Binary search\n(4–6) · 9 min", w: 9, bg: "var(--white)" },
                        { l: "Q1", w: 1, bg: "var(--teal)" },
                        { l: "", w: 3, bg: "var(--amber)" },
                        { l: "Worked example\n(7) · 6 min", w: 6, bg: "var(--white)" },
                        { l: "Q2", w: 1.5, bg: "var(--teal)" },
                        { l: "3 · Implementation\n(8–10) · 14 min", w: 14, bg: "var(--amber-soft)", border: true },
                        { l: "4 · Recursion\n(11–13) · 8 min", w: 8, bg: "var(--amber-soft)", border: true },
                        { l: "Q3", w: 1, bg: "var(--teal)" },
                        { l: "Summary\n(14) · 7 min", w: 7, bg: "var(--white)" },
                      ].map((g, i) => (
                        <div key={i} style={{ width: `${(g.w / 62) * 100}%`, borderRight: "1px solid var(--line)", background: g.bg, padding: "8px 3px", fontSize: 9, whiteSpace: "pre-line", textAlign: "center", border: g.border ? "1.5px solid var(--amber)" : undefined, color: g.bg === "var(--teal)" ? "var(--white)" : "var(--ink)" }}>
                          {g.l}
                        </div>
                      ))}
                    </div>
                    <div style={{ position: "relative", height: 22, marginTop: 2 }}>
                      {[0, 15, 30, 45, 60, 75].map((m) => (
                        <div key={m} style={{ position: "absolute", left: `${(m / 75) * 100}%`, transform: "translateX(-50%)", textAlign: "center" }}>
                          <div style={{ width: 1, height: 5, background: "var(--ink)", margin: "0 auto" }} />
                          <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 1 }}>{m} min</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 18, fontSize: 11, marginTop: 10, color: "var(--muted)", flexWrap: "wrap" }}>
                      <span>▢ Lecture slides</span><span style={{ color: "var(--teal)" }}>▮ Question</span><span style={{ color: "var(--amber)" }}>▮ Revisit</span><span>▢ Longest stretch without a question (slides 8–13)</span>
                    </div>
                  </div>
                )}
              </div>
            )}
            {tab === "students" && (
              <div>
                <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={h15}>Questions answered (of 3 checkpoints)</div>
                    {barList([
                      { label: "3", v: 26, max: 30, note: "26 students" },
                      { label: "2", v: 25, max: 30, note: "25 students" },
                      { label: "1", v: 1, max: 30, note: "1 student" },
                      { label: "0", v: 0, max: 30, note: "0 students" },
                    ])}
                  </div>
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={h15}>Correct answers (of 3)</div>
                    {barList([
                      { label: "3", v: 6, max: 30, note: "6 students" },
                      { label: "2", v: 13, max: 30, note: "13 students" },
                      { label: "1", v: 29, max: 30, note: "29 students" },
                      { label: "0", v: 4, max: 30, note: "4 students" },
                    ])}
                  </div>
                </div>

                <div style={{ ...h15, marginTop: 18 }}>Students who may want a check in</div>
                <p style={{ fontSize: 12, color: "var(--muted)" }}>Based on the 3 checkpoint questions today.</p>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 8 }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--line)", textAlign: "left" }}>
                      {["Student ID", "Answered", "Correct", "Not sure", "Pattern", "Past 3 lectures"].map((h) => <th key={h} style={{ padding: "6px 10px", fontWeight: 700 }}>{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {studentsTabRows.map((r) => (
                      <tr key={r.id} style={{ borderBottom: "1px solid var(--line)" }}>
                        <td style={{ padding: "8px 10px", fontWeight: 700 }}>{r.id}</td>
                        <td style={{ padding: "8px 10px" }}>{r.answered}</td>
                        <td style={{ padding: "8px 10px" }}>{r.correct}</td>
                        <td style={{ padding: "8px 10px" }}>{r.notSure}</td>
                        <td style={{ padding: "8px 10px", fontSize: 12 }}>{r.pattern}</td>
                        <td style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>{r.past}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p style={{ fontSize: 12, color: "var(--muted)" }}>The other 48 students answered at least 2 questions and got at least 1 right.</p>
                <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                  <button className="btn btn-primary" onClick={() => setInviting(true)}>Invite these 4 to office hours</button>
                  <button className="btn btn-secondary" onClick={exportCsv}>Export list</button>
                </div>
                {inviting && !session.invited && (
                  <div style={{ border: "1px solid var(--line)", borderRadius: 4, padding: 12, marginTop: 12, fontSize: 12 }} className="fade-in">
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>Draft message</div>
                    <p style={{ color: "var(--muted)" }}>Hi, I'm holding extra office hours Thursday 2–3pm for anyone who wants to go over binary search. No need to reply — just come by if it's useful.</p>
                    <button className="btn btn-primary" style={{ marginRight: 8 }} onClick={() => setSession((s) => ({ ...s, invited: true }))}>Send</button>
                    <button className="btn btn-secondary" onClick={() => setInviting(false)}>Cancel</button>
                  </div>
                )}
                {session.invited && <div style={{ fontSize: 13, color: "var(--green)", fontWeight: 700, marginTop: 12 }}>✓ Invitation sent to 4 students</div>}

                <div style={{ ...h15, marginTop: 18 }}>Not sure across the term</div>
                <div style={{ fontSize: 12, marginBottom: 4 }}>Students who pressed Not sure at least once</div>
                {barList([
                  { label: "Lecture 7", v: 9, max: 15 },
                  { label: "Lecture 9", v: 12, max: 15 },
                ])}
                <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 6 }}>More students are using Not sure. It gives an honest answer without guessing.</p>
              </div>
            )}
        </>}
        sidebar={<>
            {tab === "content" && (
              <>
                <div style={{ ...h15, margin: "14px 0 10px" }}>Topics that need more explanation</div>
                {(st.q1 === "asked" || !session.classRun) && weakBox(6, "Why it's fast", "Checkpoint 1: 18 of 48 correct. 20 answered 500,000.", "Likely misconception: halving once, not repeatedly.", "q1")}
                {st.q1 === "skipped" && session.classRun && <div style={{ ...box, background: "var(--surface)", color: "var(--muted)" }}>Why it's fast (6): checkpoint skipped in class.</div>}
                {st.q1 === "not-asked" && session.classRun && <div style={{ ...box, background: "var(--surface)", color: "var(--muted)" }}>Why it's fast (6): checkpoint not asked.</div>}
                {(st.q3 === "asked" || !session.classRun) && weakBox(13, "Recursive vs iterative", "Checkpoint 3: 22 of 31 correct. 6 answered iterative.", "Likely misconception: the call stack uses no memory.", "q3")}
                <div style={{ ...h15, margin: "14px 0 10px" }}>Question check</div>
                <div style={{ ...box, background: "var(--surface)" }}>
                  {(st.q3 === "asked" || !session.classRun) && <div>Checkpoint 3: No one chose D. Consider replacing it.</div>}
                  {(st.q2 === "asked" || !session.classRun) && (
                    <div style={{ marginTop: st.q3 === "asked" || !session.classRun ? 8 : 0 }}>
                      Checkpoint 2: 8 students typed 500. Offer it as a choice next time?{" "}
                      {q2Added ? <span style={{ color: "var(--green)", fontWeight: 700 }}>✓ Added</span> : <button className="btn-text" onClick={() => setQ2Added(true)}>Add as a choice</button>}
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Weak results can mean a hard topic or an unclear question.</div>
                </div>
                <div style={{ ...h15, margin: "14px 0 6px" }}>On track</div>
                <div style={{ fontSize: 12 }}>{st.q2 === "asked" || !session.classRun ? "Worked example (7): 33 of 50 correct" : "—"}</div>
              </>
            )}
            {tab === "lecture" && (
              <>
                <div style={h15}>Possible reasons</div>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, lineHeight: 1.7 }}>
                  <li>A long stretch of talking</li>
                  <li>Harder material late in the lecture</li>
                  <li>Students packing up near the end</li>
                </ul>
                <p style={{ fontSize: 12, color: "var(--muted)" }}>These are counts and timing. They do not show which reason applies.</p>
              </>
            )}
            {tab === "students" && (
              <>
                <div style={h15}>What students were told</div>
                <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, lineHeight: 1.7 }}>
                  <li>Your professor can see your answers after class.</li>
                  <li>Classmates never see them.</li>
                  <li>Answers are not graded.</li>
                </ul>
                <div style={{ background: "var(--teal-soft)", borderRadius: 4, padding: "10px 12px", marginTop: 14, fontSize: 12 }}>
                  <strong style={{ color: "var(--teal)" }}>Use this list to offer help</strong>
                  <div style={{ marginTop: 4 }}>It shows who answered wrong or Not sure most often. It is not a score and does not feed a gradebook.</div>
                </div>
              </>
            )}
        </>}
      />
    </PlatformChrome>
  );
}

function ScaledSlide({ slide }: { slide: (typeof lecture9)[number] }) {
  return <SlideThumbFit><SlideRender slide={slide} deckLabel="CS 1301 · Lecture 9 · Dr. Amanda Smith" illus /></SlideThumbFit>;
}
