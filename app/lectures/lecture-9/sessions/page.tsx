import Link from "next/link";
import { PlatformChrome } from "@/components/PlatformChrome";

export default function LectureSessions() {
  return (
    <PlatformChrome>
      <main className="metrics-layout">
        <Link href="/">← All lectures</Link>
        <h1>Choose a session</h1>
        <p>Lecture 9: Binary Search · Post Lecture Metrics</p>
        <table className="library-table">
          <thead><tr><th scope="col">Session</th><th scope="col">Presented</th><th scope="col">Signed in</th><th scope="col">Actions</th></tr></thead>
          <tbody>
            <tr><th scope="row">Section A</th><td>Nov 11 · 9:30 AM</td><td>52 students</td><td><Link className="btn btn-secondary post-lecture-link" href="/lectures/lecture-9" aria-label="View metrics for Section A">View metrics</Link></td></tr>
            <tr><th scope="row">Section B</th><td>Nov 11 · 2:00 PM</td><td>48 students</td><td><Link className="btn btn-secondary post-lecture-link" href="/lectures/lecture-9/sessions/section-b" aria-label="View metrics for Section B">View metrics</Link></td></tr>
          </tbody>
        </table>
      </main>
    </PlatformChrome>
  );
}
