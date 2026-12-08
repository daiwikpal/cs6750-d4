"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlatformChrome } from "@/components/PlatformChrome";
import { useSession } from "@/components/Session";
import { isMetricsDeck, lectureMetrics } from "@/data/metrics";

export default function Students({ params, searchParams }: { params: Promise<{ deck: string }>; searchParams: Promise<{ section?: string }> }) {
  const { deck } = use(params);
  const section = use(searchParams).section === "b" ? "b" : "a";
  const { session } = useSession();
  if (!isMetricsDeck(deck)) notFound();
  const metrics = lectureMetrics[deck];
  const data = metrics.sections[section];
  return <PlatformChrome><main className="plm">
    <Link className="plm-link" href={`/lectures/${deck}?section=${section}`}>← {metrics.title}</Link>
    <header className="plm-top"><div><h1>Students who may want a check-in</h1><div className="plm-meta"><span>{data.name}</span><span>{data.signedIn} students signed in</span></div></div>
      <button className="btn btn-secondary" onClick={() => {
        const csv = ["Student ID,Answered,Correct,Not sure,Past 3 lectures", ...data.students.map((r) => [r.id, r.answered, r.correct, r.notSure, r.past].join(","))].join("\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
        const link = document.createElement("a");
        link.href = url; link.download = `${deck}-section-${section}-check-in.csv`; link.click(); URL.revokeObjectURL(url);
      }}>Export list</button>
    </header>
    <div className="plm-detail">
      <table className="history-table"><thead><tr>{["Student ID", "Answered", "Correct", "Not sure", "Past 3 lectures"].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{data.students.map((r) => <tr key={r.id}><td>{r.id}</td><td>{r.answered}</td><td>{r.correct}</td><td>{r.notSure}</td><td>{r.past}</td></tr>)}</tbody>
      </table>
      <section><h2>What students were told</h2><ul>
        <li>Your professor can see your answers after class.</li><li>Classmates never see them.</li><li>Answers are not graded.</li>
        {session.tasSent[`${deck}:${section}`]?.includeStudents && <li>Your TAs may see a list of students who may want a check-in.</li>}
      </ul></section>
    </div>
  </main></PlatformChrome>;
}
