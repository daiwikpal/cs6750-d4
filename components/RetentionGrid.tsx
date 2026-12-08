import Link from "next/link";
import { useSession } from "./Session";
import { pct, retentionLectures, retentionRows, signal } from "@/data/metrics";
import { startItems } from "@/data/start-of-lecture";

const tone = (value: number) => value >= 75 ? "high" : value >= 50 ? "mid" : "low";

export function RetentionGrid({ due }: { due: boolean }) {
  const { session } = useSession();
  const plan = startItems(session);
  const runs = session.runs["lecture-10"] ?? [];
  return <>
    <table className="library-table ret-table">
      <thead><tr><th scope="col">Topic</th>{retentionLectures.map((lecture) => <th key={lecture.key} scope="col">{lecture.short}<small>{lecture.date}</small></th>)}<th scope="col">Next check</th></tr></thead>
      <tbody>{retentionRows.map((row) => {
        const planned = plan.find((item) => item.key === row.planKey);
        const run = runs.find((r) => r.results.some((item) => item.asked && item.question.recapFrom && item.question.sourceTitle === row.topic));
        const result = run?.results.find((item) => item.asked && item.question.recapFrom && item.question.sourceTitle === row.topic);
        const next = planned && !result ? "Lecture 10" : row.nextIfUnplanned;
        if (due && next !== "Lecture 10" && next !== "Lecture 11") return null;
        const weak = run && result && signal(result.answered, run.signedIn) === "weak";
        const value = result ? pct(result.correct, result.answered) : 0;
        return <tr key={row.topic}>
          <th scope="row">{row.topic}</th>
          {retentionLectures.slice(0, 4).map(({ key }) => {
            const cell = key !== "lecture-10" ? row.cells[key] : undefined;
            return <td key={key}>{cell && <Link href={cell.href} title={cell.weak} className={`ret-cell ${cell.weak ? "weak" : tone(cell.pct ?? 0)}`}>
              {cell.weak ? "?" : `${cell.pct}%`}
            </Link>}</td>;
          })}
          <td>{run && result ? <Link href={`/lectures/lecture-10/sessions/${run.id}#${result.question.id}`} title={`${result.answered} of ${run.signedIn} answered`} className={`ret-cell ${weak ? "weak" : tone(value)}`}>{weak ? "?" : `${value}%`}</Link>
            : planned && <span className="ret-cell planned">{planned.kind}</span>}</td>
          <td>{next}</td>
        </tr>;
      })}</tbody>
    </table>
    <div className="ret-legend">
      <span><b className="ret-cell high">75%+</b> remembered</span><span><b className="ret-cell mid">50–74%</b> partly</span>
      <span><b className="ret-cell low">under 50%</b> needs work</span><span><b className="ret-cell weak">?</b> too few answers</span>
      <span><b className="ret-cell planned">Re-ask</b> planned</span>
    </div>
  </>;
}
