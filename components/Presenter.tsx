"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Clicker, ClickerKey } from "@/components/Clicker";
import { CheckpointSlideRender, ResultsTable, ResultRow, CpTag, SlideRender, SlideThumb } from "@/components/Slides";
import type { Slide } from "@/data/decks";
import type { Checkpoint } from "@/data/checkpoints";
import { validIds } from "@/data/roster";
import { useSession, CpId } from "@/components/Session";
import { deckFooter, decks, initialQuestions, questionPlacements, type DeckId } from "@/data/questions";
import { isMetricsDeck } from "@/data/metrics";

type Item = { kind: "slide"; slide: Slide } | { kind: "cp"; id: CpId; number: string };
type Phase = "idle" | "closed" | "open" | "results" | "revisiting" | "not-asked";

export default function Presenter({ deck }: { deck: DeckId }) {
  const { session, setSession } = useSession();
  const slides = decks[deck];
  const title = slides[0].title;
  const deckLabel = deckFooter(deck);
  const questions = useMemo(() => session.versions[deck]?.[0].questions ?? initialQuestions(deck), [session.versions, deck]);
  const order = questions.map((q) => q.id);
  const byId = Object.fromEntries(questions.map((q) => [q.id, q]));

  const items: Item[] = useMemo(() => {
    const it: Item[] = [];
    const placements = questionPlacements(questions);
    slides.forEach((s) => {
      it.push({ kind: "slide", slide: s });
      placements.filter((p) => p.after === s.n).forEach(({ question, number }) => it.push({ kind: "cp", id: question.id, number }));
    });
    return it;
  }, [slides, questions]);

  const total = items.length;
  const [idx, setIdx] = useState(0);
  const cur = items[idx];
  const [lectureSec, setLectureSec] = useState(0);
  const [qSec, setQSec] = useState(0);
  const [phase, setPhase] = useState<Record<CpId, Phase>>({});
  const [counts, setCounts] = useState<Record<string, Record<string, number>>>({});
  const [maya, setMaya] = useState<Record<CpId, string | null>>({});
  const [revealed, setRevealed] = useState<CpId | null>(null);
  const [revisitIdx, setRevisitIdx] = useState(0);
  const [revisiting, setRevisiting] = useState<CpId | null>(null);
  const [retaught, setRetaught] = useState<string[]>([]);
  const [closeWarn, setCloseWarn] = useState<CpId | null>(null);
  const [ended, setEnded] = useState(false);
  const [revisits, setRevisits] = useState(0);
  const [prevAsked, setPrevAsked] = useState<{ id: CpId; nonAnswers: number } | null>(null); // last checkpoint that was actually asked

  // Clicker state
  const [clickerFocused, setClickerFocused] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [idEntry, setIdEntry] = useState("");
  const [idError, setIdError] = useState<string | null>(null);
  const [numEntry, setNumEntry] = useState("");
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [noSignal, setNoSignal] = useState(false);
  const [q3FailArmed, setQ3FailArmed] = useState(true); // scripted: first send on Q3 fails

  const curCpId: CpId | null = cur.kind === "cp" ? cur.id : null;
  const curCp: Checkpoint | null = curCpId ? byId[curCpId] : null;
  const curPhase: Phase = curCpId ? phase[curCpId] ?? "idle" : "idle";

  const classSize = 52;
  const signedCount = signedIn ? classSize : classSize - 1;

  // Lecture timer
  useEffect(() => {
    const t = setInterval(() => setLectureSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  // Question timer
  useEffect(() => {
    if (!curCpId || curPhase !== "open") return;
    const t = setInterval(() => setQSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [curCpId, curPhase]);

  const mayaBucket = (id: CpId): string | null => {
    const m = maya[id];
    if (!m) return null;
    if (m === "NotSure") return "NS";
    const q = byId[id];
    if (q.kind === "number") {
      const v = String(Number(m));
      if (v === String(q.correctNumber)) return q.correctBucket ?? v;
      return v !== q.correctBucket && Object.hasOwn(q.finals, v) ? v : "other";
    }
    return m;
  };
  const targets = useCallback((id: CpId): Record<string, number> => {
    const finals = byId[id].finals;
    const mb = mayaBucket(id);
    const t: Record<string, number> = {};
    for (const b of Object.keys(finals)) t[b] = finals[b] - (mb === b && finals[b] > 0 ? 1 : 0);
    return t;
  }, [maya, questions]);

  // Simulation of classmates' answers
  const simRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stopSim = () => { if (simRef.current) { clearInterval(simRef.current); simRef.current = null; } };
  useEffect(() => {
    if (!curCpId || curPhase !== "open") { stopSim(); return; }
    const id = curCpId;
    const mid = byId[id].mid;
    let tick = 0;
    simRef.current = setInterval(() => {
      tick++;
      setCounts((c) => {
        const t = targets(id);
        const next = { ...c[id] };
        for (const b of Object.keys(t)) next[b] = Math.min(next[b] ?? 0, t[b]);
        const below = Object.keys(t).filter((b) => (next[b] ?? 0) < t[b]);
        if (below.length === 0) { stopSim(); return { ...c, [id]: next }; }
        // pass through mid snapshot near the middle of the run
        if (tick === 11 && mid) for (const b of Object.keys(mid)) next[b] = Math.min(Math.max(next[b] ?? 0, mid[b]), t[b]);
        else {
          // add a few answers per tick toward targets
          let n = 3;
          while (n-- > 0) {
            const b2 = Object.keys(t).filter((b) => (next[b] ?? 0) < t[b]);
            if (!b2.length) break;
            const pick = b2[Math.floor(Math.random() * b2.length)];
            next[pick] = (next[pick] ?? 0) + 1;
          }
        }
        return { ...c, [id]: next };
      });
    }, 450);
    return stopSim;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [curCpId, curPhase === "open", maya]);

  const answered = (id: CpId) => Math.min(classSize, Object.values(displayCountsB(id)).reduce((a, b) => a + b, 0));
  const notConnected = deck === "lecture-10" && curCpId === "q3" && (curPhase === "open" || curPhase === "results") ? 2 : 0;

  // Navigation
  const markPassed = (from: number, to: number) => {
    items.forEach((it, i) => {
      if (it.kind === "cp" && phase[it.id] === "closed" && i < to) {
        setPhase((p) => ({ ...p, [it.id]: "not-asked" }));
      }
    });
  };
  const go = useCallback((to: number) => {
    const clamped = Math.max(0, Math.min(total - 1, to));
    markPassed(idx, clamped);
    setIdx(clamped);
    setRevisiting(null);
    if (clamped !== idx) { setRevealed(null); setNumEntry(""); setCloseWarn(null); }
    const it = items[clamped];
    if (it.kind === "cp" && (!phase[it.id] || phase[it.id] === "idle")) setPhase((p) => ({ ...p, [it.id]: "closed" }));
  }, [idx, items, phase, total]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (clickerFocused) return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [clickerFocused, go, idx]);

  const openResponses = (id: CpId) => {
    // compute skipped count on previous asked checkpoint for encouragement
    setPhase((p) => ({ ...p, [id]: "open" }));
    setQSec(0);
    setCounts((c) => ({ ...c, [id]: {} }));
  };

  const closeResponses = (id: CpId, force = false) => {
    const n = answered(id);
    if (!force && n < classSize * 0.75) { setCloseWarn(id); return; }
    setCloseWarn(null);
    stopSim();
    setPhase((p) => ({ ...p, [id]: "results" }));
    // record non-answers for the next asked question's encouragement
    setPrevAsked({ id, nonAnswers: Math.max(0, classSize - n - notConnected) });
  };

  const skipCp = (id: CpId) => {
    setPhase((p) => ({ ...p, [id]: "not-asked" }));
    go(idx + 1);
  };

  const encourFor = (id: CpId): number => {
    if (byId[id].recapFrom || !prevAsked) return -1;
    // the previous ASKED checkpoint only: skipped/not-asked checkpoints don't count
    const earlier = order.indexOf(prevAsked.id) < order.indexOf(id);
    return earlier && prevAsked.nonAnswers > 0 ? prevAsked.nonAnswers : -1;
  };
  const mayaEncour = (id: CpId): boolean => {
    if (byId[id].recapFrom || !prevAsked) return false;
    return order.indexOf(prevAsked.id) < order.indexOf(id) && prevAsked.nonAnswers > 0 && maya[prevAsked.id] == null;
  };

  // Maya's clicker message
  const mayaScreen = (): { status: string; color: string; right: string; head: string; sub: string } => {
    if (ended) return { status: "Signed out", color: "var(--muted)", right: "", head: "Signed out", sub: "Your answers were cleared from this clicker." };
    if (!signedIn) {
      if (idError === "digits") return { status: "Connected", color: "var(--green)", right: "Not signed in", head: idEntry || "Not signed in", sub: "Student IDs are 9 digits.\nPress Clear to start again." };
      if (idError === "unknown") return { status: "Connected", color: "var(--green)", right: "Not signed in", head: idEntry, sub: "ID not found for this class.\nCheck the number and press Send." };
      if (confirmSignOut) return { status: "Connected", color: "var(--green)", right: "Not signed in", head: "Press Send to sign out", sub: "" };
      return {
        status: "Connected", color: "var(--green)", right: "Not signed in",
        head: idEntry || "Not signed in",
        sub: idEntry ? "Student ID typed.\nPress Send to sign in." : "Type your 9-digit student ID,\nthen press Send.",
      };
    }
    if (confirmSignOut) return { status: "Connected", color: "var(--green)", right: `ID ${idEntry}`, head: "Press Send to sign out", sub: "" };
    if (noSignal) return { status: "No signal", color: "var(--amber)", right: `ID ${idEntry}`, head: "Not sent", sub: "No connection to the classroom.\nPress any key to try again." };
    const base = { status: "Connected", color: "var(--green)", right: `ID ${idEntry}` };
    if (!curCpId || curPhase === "idle") return { ...base, head: signedIn ? "Signed in. Waiting for a question." : "Not signed in", sub: "" };
    if (curPhase === "closed") {
      const a = maya[curCpId];
      return { ...base, head: "Responses closed", sub: a ? `Your last answer, ${a === "NotSure" ? "Not sure" : a}, was counted.` : "No answer was recorded for this one." };
    }
    if (curPhase === "open") {
      const encour = mayaEncour(curCpId) ? prevAsked!.nonAnswers : -1;
      const m = maya[curCpId];
      const isNum = curCp?.kind === "number";
      const name = curCp?.label.split(" (")[0] ?? "Question";
      if (numEntry) return { ...base, head: numEntry, sub: "Press Send to submit.\nPress Clear to start again." };
      if (m === "NotSure") return { ...base, head: "Not sure sent ✓", sub: `Counted as Not sure. You can still pick ${isNum ? "a number" : "A, B, C or D"}.` };
      if (m) return { ...base, head: `${m} sent ✓`, sub: isNum ? "Type a new number and press Send to change it." : "You can change your answer until responses close.\nOnly your latest answer counts." };
      const skip = encour > 0;
      const encLine = skip
        ? isNum
          ? "Give this one a try\nNo answer last time, and that is okay. Type a number, or press Not sure."
          : "Give this one a try\nNo answer last time, and that is okay. Press A, B, C or D, or press Not sure."
        : null;
      if (encLine) {
        const [h, s2] = encLine.split("\n");
        return { ...base, head: h, sub: s2 };
      }
      return { ...base, head: `${name} open`, sub: isNum ? "Type a number, then press Send.\nNot sure? Press Not sure." : "Press A, B, C or D.\nNot sure? Press Not sure." };
    }
    if (curPhase === "results") {
      if (revealed === curCpId) {
        const correct = curCp?.kind === "number" ? String(curCp.correctNumber) : curCp?.choices?.find((c) => c.correct)?.letter;
        return { ...base, head: `Correct answer: ${correct}`, sub: `Your answer: ${maya[curCpId] === "NotSure" ? "Not sure" : maya[curCpId] ?? "none"}` };
      }
      const a = maya[curCpId];
      return { ...base, head: "Responses closed", sub: a ? `Your answer: ${a === "NotSure" ? "Not sure" : a}` : "No answer was recorded for this one." };
    }
    if (curPhase === "revisiting" || revisiting) return { ...base, head: "No question open", sub: "Listen for the next question." };
    return { ...base, head: "No question open", sub: "Listen for the next question." };
  };

  const mayaSend = (id: CpId, value: string) => {
    // scripted Q3 drop
    if (deck === "lecture-10" && id === "q3" && q3FailArmed) {
      setQ3FailArmed(false);
      setNoSignal(true);
      setPendingSend({ id, value });
      return;
    }
    setMaya((m) => ({ ...m, [id]: value }));
  };
  const [pendingSend, setPendingSend] = useState<{ id: CpId; value: string } | null>(null);

  const onKey = (k: ClickerKey) => {
    if (ended) return;
    if (noSignal) { setNoSignal(false); if (pendingSend) { setMaya((m) => ({ ...m, [pendingSend.id]: pendingSend.value })); setPendingSend(null); } return; }
    if (k === "SignOut") { if (signedIn) setConfirmSignOut(true); return; }
    if (confirmSignOut) {
      if (k === "Send") { setSignedIn(false); setIdEntry(""); setIdError(null); setConfirmSignOut(false); setMaya({}); }
      else setConfirmSignOut(false);
      return;
    }
    if (!signedIn) {
      if (/^[0-9]$/.test(k)) { setIdError(null); setIdEntry((v) => (v + k).slice(0, 12)); }
      else if (k === "Clear") { setIdEntry(""); setIdError(null); }
      else if (k === "Send") {
        if (idEntry.length !== 9) setIdError("digits");
        else if (!validIds.has(idEntry)) setIdError("unknown");
        else { setSignedIn(true); setIdError(null); }
      }
      return;
    }
    // signed in
    if (!curCpId || curPhase !== "open") return;
    const id = curCpId;
    const isNum = curCp?.kind === "number";
    if (isNum) {
      if (/^[0-9]$/.test(k)) setNumEntry((v) => (v + k).slice(0, 9));
      else if (k === "Clear") setNumEntry("");
      else if (k === "Send" && numEntry) { mayaSend(id, numEntry); setNumEntry(""); }
      else if (k === "NotSure") mayaSend(id, "NotSure");
    } else {
      if (["A", "B", "C", "D"].includes(k)) mayaSend(id, k);
      else if (k === "NotSure") mayaSend(id, "NotSure");
      else if (k === "Send" && maya[id]) { /* already sent */ }
    }
  };

  const displayCountsB = (id: CpId): Record<string, number> => {
    const t = targets(id);
    const d: Record<string, number> = {};
    for (const [b, value] of Object.entries(counts[id] ?? {})) d[b] = Math.min(value, t[b] ?? value);
    const mb = mayaBucket(id);
    if (mb) d[mb] = (d[mb] ?? 0) + 1;
    return d;
  };

  const rowsForB = (id: CpId): ResultRow[] => {
    const cp = byId[id];
    const d = displayCountsB(id);
    if (cp.kind === "number") {
      const correctKey = cp.correctBucket ?? String(cp.correctNumber);
      const keys = [...new Set([correctKey, ...Object.keys(cp.finals).filter((k) => k !== "NS" && k !== "other"), "other", "NS"])];
      const numMax = Math.max(0, ...keys.filter((k) => k !== correctKey && k !== "NS").map((k) => d[k] ?? 0));
      const mk = (key: string, label: string, correct = false): ResultRow => ({ key, label: "", text: label, count: d[key] ?? 0, correct, amber: !correct && key !== "NS" && numMax > 0 && (d[key] ?? 0) === numMax });
      return keys.map((key) => mk(key, key === correctKey ? cp.correctNumber!.toLocaleString("en-US") : key === "other" ? "Other numbers" : key === "NS" ? "Not sure" : Number(key).toLocaleString("en-US"), key === correctKey));
    }
    const wrongMax = Math.max(0, ...cp.choices!.filter((c) => !c.correct).map((c) => d[c.letter] ?? 0));
    const rows: ResultRow[] = cp.choices!.map((c) => ({
      key: c.letter, label: c.letter,
      text: c.text,
      count: d[c.letter] ?? 0, correct: !!c.correct,
      amber: !c.correct && (d[c.letter] ?? 0) === wrongMax && wrongMax > 0,
    }));
    rows.push({ key: "NS", label: "", text: "Not sure", count: d.NS ?? 0 });
    return rows;
  };

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const fmtQ = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const nextCpName = useMemo(() => {
    for (let i = idx; i < items.length; i++) {
      const it = items[i];
      if (it.kind === "cp" && phase[it.id] !== "results" && phase[it.id] !== "not-asked") {
        return byId[it.id].label;
      }
    }
    return null;
  }, [idx, items, phase, questions]);

  const askedCount = order.filter((o) => phase[o] === "results" || phase[o] === "revisiting" || phase[o] === "open").length;
  const isLastSlide = idx === total - 1;
  const sourceId = (cp: Checkpoint): DeckId => cp.retention && cp.sourceTitle === "Lists and indexing" ? "lecture-6" :
    cp.recapFrom === "Lecture 9" ? "lecture-9" : cp.recapFrom === "Lecture 7" ? "lecture-7" : deck;

  const endLecture = () => {
    const results = questions.map((question) => {
      const asked = ["results", "revisiting", "open"].includes(phase[question.id] ?? "");
      const rows = asked ? rowsForB(question.id) : [];
      return {
        question, asked, answered: asked ? answered(question.id) : 0,
        correct: rows.find((r) => r.correct)?.count ?? 0, unsure: rows.find((r) => r.key === "NS")?.count ?? 0,
        rows: rows.map(({ text, label, count, correct }) => ({ text: label ? `${label}. ${text}` : text, count, correct })),
      };
    });
    const run = { id: String(Date.now()), endedAt: new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }), signedIn: signedCount, classSize, revisits, results };
    setSession((s) => ({ ...s, runs: { ...s.runs, [deck]: [run, ...(s.runs[deck] ?? [])] } }));
    setEnded(true);
    setSignedIn(false);
    setIdEntry("");
  };

  const encour = curCpId ? encourFor(curCpId) : -1;

  // ---------- render ----------
  const screen = mayaScreen();

  const classView = () => {
    if (revealed === curCpId && curCp) {
      // class display: results slide
      const rows = rowsForB(curCp.id);
      const max = Math.max(1, ...rows.map((r) => r.count));
      return (
        <div style={{ width: "100%", aspectRatio: "16/9", background: "var(--white)", border: "1px solid var(--line)", padding: "14px 20px" }}>
          <CpTag n={curCp.label.toUpperCase()} />
          <span style={{ float: "right", fontSize: 11, color: "var(--muted)" }}>Class results</span>
          <div style={{ fontSize: 13, fontWeight: 700, margin: "10px 0 8px" }}>{curCp.question}</div>
          <ResultsTable rows={rows} max={max} small />
          {curCp.why && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Why: {curCp.why}</div>}
        </div>
      );
    }
    if (revisiting && curCp) {
      const source = sourceId(curCp);
      const s = decks[source].find((sl) => sl.n === curCp.sourceSlides[revisitIdx]);
      return s ? <SlideRender slide={s} deckLabel={deckFooter(source)} number={s.n} illus={source === "lecture-9"} /> : null;
    }
    if (cur.kind === "cp" && curCp) {
      return <CheckpointSlideRender cp={curCp} deckLabel={deckLabel} status={curPhase === "open" ? "Responses open" : "Responses closed"} number={cur.number} />;
    }
    if (cur.kind === "slide") return <SlideRender slide={cur.slide} deckLabel={deckLabel} number={cur.slide.n} />;
    return null;
  };

  const panel = () => {
    if (ended) {
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Lecture ended</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 12 }}>All clickers signed out.</div>
          <Link className="btn btn-primary" style={{ display: "block", textAlign: "center" }} href={isMetricsDeck(deck) ? `/lectures/${deck}` : `/lectures/${deck}/sessions/${session.runs[deck]?.[0]?.id}`}>Open Post Lecture Metrics →</Link>
        </div>
      );
    }
    if (isLastSlide && !curCp) {
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Last slide of the lecture</div>
          <div style={{ fontSize: 12, marginBottom: 4 }}>{askedCount} checkpoint{askedCount === 1 ? "" : "s"} asked · {revisits} revisit{revisits === 1 ? "" : "s"}</div>
          <button className="btn btn-primary" style={{ width: "100%", marginTop: 10 }} onClick={endLecture}>End lecture</button>
        </div>
      );
    }
    if (revisiting && curCp) {
      const n = revisitingIdx0();
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>Revisiting slide{curCp.sourceSlides.length > 1 ? `s ${curCp.sourceSlides[0]}–${curCp.sourceSlides[curCp.sourceSlides.length - 1]}` : ` ${curCp.sourceSlides[0]}`}</div>
          <div style={{ fontWeight: 700, fontSize: 12, margin: "8px 0 4px" }}>Why you are here</div>
          <p style={{ fontSize: 12, margin: "0 0 8px" }}>{curCp.revisitLine ?? ""}</p>
          {revisitIdx < curCp.sourceSlides.length - 1 && (
            <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 8 }} onClick={() => setRevisitIdx((i) => i + 1)}>
              Next source slide ({curCp.sourceSlides[revisitIdx + 1]}) →
            </button>
          )}
          <button className="btn btn-primary" style={{ width: "100%" }} onClick={() => {
            setRevisiting(null);
            if (curCp.startKind === "Recap" && !retaught.includes(revisiting)) {
              setRetaught((r) => [...r, revisiting]); openResponses(revisiting);
            } else { setRevisits((n) => n + 1); setPhase((p) => ({ ...p, [revisiting]: "results" })); }
          }}>
            {curCp.startKind === "Recap" && !retaught.includes(revisiting) ? "Open responses" : "Resume lecture"}
          </button>
          {!curCp.recapFrom && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Resuming returns to the checkpoint results.</div>}
        </div>
      );
    }
    if (!curCp || !curCpId) {
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Lecture in progress</div>
          {nextCpName && (
            <>
              <div style={{ fontWeight: 700, fontSize: 12, marginTop: 12 }}>Next slide</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 14 }}>{nextCpName}</div>
            </>
          )}
          <div style={{ fontWeight: 700, fontSize: 12 }}>Clickers signed in</div>
          <div style={{ fontSize: 18, fontWeight: 700 }}>{signedCount} of {classSize}</div>
          <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Students answer on clickers. No phones or laptops needed.</div>
        </div>
      );
    }
    const id = curCpId;
    const cp = curCp;
    const name = cp.label;
    if (curPhase === "closed" || curPhase === "idle" || curPhase === "not-asked") {
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{name}{cp.recapFrom ? ` · from ${cp.recapFrom}` : ""} · {cp.est}</div>
          <p style={{ fontSize: 12, margin: "10px 0" }}>Responses are closed</p>
          <p style={{ fontSize: 12, color: "var(--muted)" }}>{signedCount} clickers are signed in. Individual answers are never shown to the class.</p>
          <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 8 }} onClick={() => {
            if (cp.startKind === "Recap" && !retaught.includes(id)) { setRevisitIdx(0); setRevisiting(id); }
            else openResponses(id);
          }}>{cp.startKind === "Recap" && !retaught.includes(id) ? `Re-show slide ${cp.sourceSlides[0]}` : "Open responses"}</button>
          <button className="btn-text" onClick={() => { skipCp(id); if (isLastSlide) endLecture(); }}>Skip this checkpoint</button>
        </div>
      );
    }
    if (curPhase === "open") {
      const n = answered(id);
      const rows = rowsForB(id);
      const max = Math.max(1, ...rows.map((r) => r.count));
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{name}</div>
          <div style={{ color: "var(--teal)", fontWeight: 700, fontSize: 12, margin: "8px 0 2px" }}>Responses open</div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{n} of {classSize} answered <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 400 }}>{fmtQ(qSec)}</span></div>
          {encour > 0 && (
            <div style={{ fontSize: 11, color: "var(--muted)", margin: "6px 0" }}>
              Encouragement is on · {encour} clicker{encour === 1 ? "" : "s"} that skipped the last question {encour === 1 ? "is" : "are"} showing a short encouraging message. You are not shown which ones.
            </div>
          )}
          <div style={{ margin: "8px 0" }}>
            <ResultsTable rows={rows} max={max} small />
          </div>
          {cp.kind === "number" && <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 6 }}>Students type a number and press Send.</div>}
          {notConnected > 0 && <div style={{ fontSize: 11, color: "var(--muted)" }}>{notConnected} clickers not connected</div>}
          {closeWarn === id && (
            <div style={{ fontSize: 12, border: "1px solid var(--amber)", background: "var(--amber-soft)", borderRadius: 4, padding: "6px 8px", margin: "8px 0" }}>
              {n} of {classSize} have answered. Close now?{" "}
              <button className="btn-text" onClick={() => closeResponses(id, true)}>Close now</button>{" "}
              <button className="btn-text" onClick={() => setCloseWarn(null)}>Keep open</button>
            </div>
          )}
          <button className="btn btn-secondary" style={{ width: "100%", marginTop: 8 }} onClick={() => closeResponses(id)}>Close responses</button>
        </div>
      );
    }
    if (curPhase === "results") {
      const n = answered(id);
      const rows = rowsForB(id);
      const max = Math.max(1, ...rows.map((r) => r.count));
      if (revealed === id) {
        return (
          <div style={{ padding: 14 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{name}</div>
            <div style={{ background: "var(--teal-soft)", borderRadius: 4, fontSize: 12, padding: "6px 8px", margin: "8px 0", color: "var(--teal)", fontWeight: 700 }}>
              Results are on the classroom display
            </div>
            <p style={{ fontSize: 12, color: "var(--muted)" }}>The class sees totals only, with the correct answer marked.</p>
            <ResultsTable rows={rows} max={max} small />
            {cp.callout && <div style={{ background: "var(--amber-soft)", fontSize: 11, padding: "6px 8px", borderRadius: 4, margin: "8px 0" }}>{cp.callout}</div>}
            <div style={{ fontWeight: 700, fontSize: 12, margin: "10px 0 6px" }}>What next?</div>
            <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 6 }} onClick={() => setRevealed(null)}>Hide results</button>
            {cp.sourceSlides.length > 0 && (
              <button className="btn btn-primary" style={{ width: "100%", marginBottom: 6 }} onClick={() => { setRevisiting(id); setPhase((p) => ({ ...p, [id]: "revisiting" })); setRevisitIdx(0); setRevealed(null); }}>
                Revisit {cp.sourceTitle}
              </button>
            )}
            <button className="btn btn-secondary" style={{ width: "100%" }} onClick={() => isLastSlide ? endLecture() : go(idx + 1)}>{isLastSlide ? "End lecture" : "Move on"}</button>
          </div>
        );
      }
      return (
        <div style={{ padding: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{name}</div>
          <div style={{ fontSize: 14, margin: "8px 0 4px" }}>
            <span style={{ fontWeight: 700 }}>{n} of {classSize} answered</span>
            <span style={{ color: "var(--muted)" }}> · {Math.max(0, classSize - n - notConnected)} didn't answer · {notConnected} not connected</span>
          </div>
          <ResultsTable rows={rows} max={max} small />
          
          {cp.callout && <div style={{ background: "var(--amber-soft)", fontSize: 11, padding: "6px 8px", borderRadius: 4, margin: "8px 0" }}>{cp.callout}</div>}
          <div style={{ fontWeight: 700, fontSize: 12, margin: "10px 0 6px" }}>What next?</div>
          <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 6 }} onClick={() => setRevealed(id)}>Reveal results to class</button>
          {cp.sourceSlides.length > 0 && !cp.recapFrom && (
            <button className="btn btn-primary" style={{ width: "100%", marginBottom: 6 }} onClick={() => { setRevisiting(id); setPhase((p) => ({ ...p, [id]: "revisiting" })); setRevisitIdx(0); }}>
              Revisit source slides ({cp.sourceSlides[0]}{cp.sourceSlides.length > 1 ? `–${cp.sourceSlides[cp.sourceSlides.length - 1]}` : ""})
            </button>
          )}
          <button className="btn btn-secondary" style={{ width: "100%", marginBottom: 6 }} onClick={() => isLastSlide ? endLecture() : go(idx + 1)}>{isLastSlide ? "End lecture" : "Move on"}</button>
          <button className="btn-text" onClick={() => { setPhase((p) => ({ ...p, [id]: "open" })); setRevealed(null); }}>Reopen responses</button>
        </div>
      );
    }
    return null;
  };

  const revisitingIdx0 = () => revisitIdx;

  return (
    <div style={{ height: "100vh", background: "var(--surface)", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", gap: 0, padding: "8px 16px 0", fontSize: 12, color: "var(--muted)" }}>
        <div style={{ width: "66%" }}>Professor view</div>
        <div style={{ width: "34%" }}>Student clicker</div>
      </div>
      <div style={{ display: "flex", flex: 1, gap: 16, padding: "6px 16px 16px", minHeight: 0 }}>
        {/* Professor view */}
        <div style={{ flex: 2, background: "var(--white)", border: "1px solid var(--line)", display: "flex", flexDirection: "column", minWidth: 0 }}>
          {/* presenter strip */}
          <div style={{ background: "var(--presenter)", color: "var(--white)", padding: "8px 12px", display: "flex", alignItems: "center", gap: 12, fontSize: 13 }}>
            <span style={{ color: "#B9BEC4", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 700 }}>Presenter view</span>
            <span>{title}</span>
            <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 }}>
              <button onClick={() => go(idx - 1)} aria-label="Previous slide" style={{ background: "none", border: "1px solid #565C63", color: "var(--white)", borderRadius: 4, minHeight: 26, padding: "2px 10px", fontSize: 13 }}>◀</button>
              <span style={{ fontSize: 12 }}>{idx + 1} / {total}</span>
              <button onClick={() => go(idx + 1)} aria-label="Next slide" style={{ background: "none", border: "1px solid #565C63", color: "var(--white)", borderRadius: 4, minHeight: 26, padding: "2px 10px", fontSize: 13 }}>▶</button>
              <span style={{ fontSize: 12, color: "#B9BEC4" }}>{fmt(lectureSec)}</span>
            </span>
          </div>
          <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
            {/* class view */}
            <div style={{ flex: 1.3, borderRight: "1px solid var(--line)", padding: 14, overflowY: "auto" }}>
              <div className="sec-label" style={{ marginBottom: 8 }}>What the class sees</div>
              {classView()}
              {curCp && !revisiting && (
                <div style={{ marginTop: 12 }}>
                  <div className="sec-label" style={{ marginBottom: 6 }}>Source slide</div>
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <SlideThumb width={200}>
                      <SlideRender
                        slide={decks[sourceId(curCp)].find((sl) => sl.n === curCp.sourceSlides.at(-1)) ?? { n: curCp.sourceSlides[0], title: curCp.sourceTitle }}
                        deckLabel={deckFooter(sourceId(curCp))}
                        illus={curCp.recapFrom === "Lecture 9"}
                      />
                    </SlideThumb>
                    <div>
                      <div style={{ fontSize: 12 }}>{curCp.sourceTitle}</div>
                      <div style={{ fontSize: 11, color: "var(--muted)" }}>This question was written from this slide.</div>
                    </div>
                  </div>
                </div>
              )}
              {isLastSlide && <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 8 }}>Last slide of the lecture.</div>}
            </div>
            {/* checkpoint panel */}
            <div style={{ flex: 1, overflowY: "auto" }}>{panel()}</div>
          </div>
        </div>
        {/* Clicker */}
        <div style={{ flex: 1, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
          <Clicker
            status={screen.status}
            statusColor={screen.color}
            idLabel={screen.right}
            headline={screen.head}
            subline={screen.sub}
            mcEnabled={!(!!curCpId && curPhase === "open" && curCp?.kind === "number")}
            onPress={onKey}
            onFocusChange={setClickerFocused}
          />
        </div>
      </div>
    </div>
  );
}
