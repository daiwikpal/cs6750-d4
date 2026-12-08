"use client";

import { useRef, useState } from "react";
import { lectureMetrics, signal, taMisconceptions, taOnTrackName, taPlanPhrase, TA_GROUP, type SectionId } from "@/data/metrics";
import { questionIds, startItems } from "@/data/start-of-lecture";
import { useSession, type Session } from "./Session";

function draftEmail(sectionId: SectionId, state: Session) {
  const section = lectureMetrics["lecture-9"].sections[sectionId];
  const groups = new Map<string, { seed: (typeof taMisconceptions)[number]; parts: (typeof taMisconceptions)[number]["parts"] }>();
  for (const seed of taMisconceptions) for (const part of seed.parts) {
    const label = state.labels[`lecture-9:${part.q}`]?.replace(/^[^:]+:\s*/, "");
    const name = label && !["halving once", "stack uses no memory"].includes(label) ? label : seed.heading;
    const group = groups.get(name) ?? { seed, parts: [] };
    group.parts.push(part);
    groups.set(name, group);
  }
  const byId = Object.fromEntries(section.questions.map((q) => [q.id, q]));
  const sections = [...groups].map(([name, { seed, parts }], i) => {
    const weak = parts.map(({ q }) => byId[q]).find((q) => signal(q.answered, section.signedIn) === "weak");
    const data = parts.map(({ q, key, phrase }) => {
      const result = byId[q];
      return `${result.segments.find((s) => s.key === key)?.count ?? 0}${result.kind === "mc" ? ` of ${result.answered}` : ""} ${phrase} on ${q.toUpperCase()}.`;
    }).join(" ");
    return `${i + 1}. ${name}\n${data}${weak ? ` Only ${weak.answered} of ${section.signedIn} answered, so it may be more common than it looks.` : ""}\n${weak ? seed.weakAsk : `If you hear: ${seed.hear}`}\nTry: ${seed.tip}`;
  });
  const onTrack = section.questions.filter((q) => state.nextChoices[q.id as keyof Session["nextChoices"]] === "None" && signal(q.answered, section.signedIn) !== "weak" && q.correct / q.answered >= 0.5);
  const phrases = questionIds.flatMap((id) => {
    const choice = state.nextChoices[id];
    return choice === "None" ? [] : [taPlanPhrase[id][choice]];
  });
  if (!phrases.length && startItems(state).length) phrases.push("running a Retention check");
  const closing = phrases.length > 1 ? `${phrases.slice(0, -1).join(", ")} and ${phrases.at(-1)}` : phrases[0];
  return [
    "Hi all,", `Here's what to watch for in office hours after today's Lecture 9 checkpoints (${section.name}, ${section.signedIn} students).`,
    ...sections,
    ...(onTrack.length ? [`On track: ${onTrack.map((q) => `${taOnTrackName[q.id]}, ${q.correct} of ${q.answered} correct`).join("; ")}.`] : []),
    ...(closing ? [`I'm ${closing} at the start of Lecture 10 on Friday.`] : []),
    "Thanks,\nAmanda",
  ].join("\n\n");
}

export function SendToTas({ section }: { section: SectionId }) {
  const { session, setSession } = useSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [include, setInclude] = useState(false);
  const [feedback, setFeedback] = useState("");
  const key = `lecture-9:${section}`;
  const sent = session.tasSent[key];
  const students = lectureMetrics["lecture-9"].sections[section].students;
  const ids = `Students who may want a check-in: ${students.map((s) => s.id).join(", ")}`;
  const message = !include ? body : body.includes("\n\nThanks,") ? body.replace("\n\nThanks,", `\n\n${ids}\n\nThanks,`) : `${body}\n\n${ids}`;
  return <>
    <button className="btn btn-secondary" onClick={() => {
      setSubject("Office hours this week: Lecture 9, binary search");
      setBody(draftEmail(section, session)); setInclude(false); setFeedback("");
      dialog.current?.showModal();
    }}>{sent ? `Sent to ${TA_GROUP.count} TAs ${sent.at}` : "Send to TAs"}</button>
    <dialog ref={dialog} className="tas-dialog" aria-labelledby="tas-title">
      <header><h2 id="tas-title">Email your TAs</h2><button className="btn-text" aria-label="Close" onClick={() => dialog.current?.close()}>×</button></header>
      <div className="tas-fields">
        <span>To</span><span><span className="plm-tag">{TA_GROUP.name} ({TA_GROUP.count})</span></span>
        <label htmlFor="tas-subject">Subject</label><input id="tas-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
      </div>
      <textarea aria-label="Email body" value={message} onChange={(e) => setBody(e.target.value.replace(`\n\n${ids}`, ""))} />
      <label className="tas-opt"><input type="checkbox" checked={include} onChange={(e) => setInclude(e.target.checked)} />
        <span>Include the {students.length} students who may want a check-in
          <small>Students were told only you see their answers. Checking this updates what students are told.</small>
        </span>
      </label>
      <footer>
        <span role="status">{feedback}</span>
        <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Cancel</button>
        <button className="btn btn-secondary" onClick={async () => {
          try { await navigator.clipboard.writeText(`${subject}\n\n${message}`); setFeedback("Copied"); }
          catch { setFeedback("Clipboard unavailable"); }
        }}>Copy</button>
        <button className="btn btn-primary" onClick={() => {
          const at = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
          setSession((s) => ({ ...s, tasSent: { ...s.tasSent, [key]: { at, includeStudents: include } } }));
          dialog.current?.close();
        }}>Send</button>
      </footer>
    </dialog>
  </>;
}
