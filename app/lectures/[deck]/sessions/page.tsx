"use client";

import { use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlatformChrome } from "@/components/PlatformChrome";
import { useSession } from "@/components/Session";
import { decks, isDeck } from "@/data/questions";

export default function DeckSessions({ params }: { params: Promise<{ deck: string }> }) {
  const { deck } = use(params);
  if (!isDeck(deck)) notFound();
  const { session } = useSession();
  const runs = session.runs[deck] ?? [];
  return (
    <PlatformChrome>
      <main className="metrics-layout">
        <Link href="/">← All lectures</Link>
        <h1>Choose a session</h1>
        <p>{decks[deck][0].title} · Post Lecture Metrics</p>
        {runs.length ? (
          <table className="library-table">
            <thead><tr><th scope="col">Session</th><th scope="col">Presented</th><th scope="col">Signed in</th><th scope="col">Actions</th></tr></thead>
            <tbody>{runs.map((run, i) => (
              <tr key={run.id}>
                <th scope="row">Session {runs.length - i}</th><td>{run.endedAt}</td><td>{run.signedIn} students</td>
                <td><Link className="btn btn-secondary post-lecture-link" href={`/lectures/${deck}/sessions/${run.id}`} aria-label={`View metrics for session ${runs.length - i}`}>View metrics</Link></td>
              </tr>
            ))}</tbody>
          </table>
        ) : (
          <div className="library-empty">No sessions yet. Present this deck and end the lecture to see its metrics here. <Link href={`/open/${deck}`}>Open in Google Slides ↗</Link></div>
        )}
      </main>
    </PlatformChrome>
  );
}
