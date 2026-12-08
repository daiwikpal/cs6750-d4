"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PlatformChrome } from "@/components/PlatformChrome";
import { DeckGlyph } from "@/components/SlidesChrome";
import { useSession } from "@/components/Session";
import { courses, library, type CourseId } from "@/data/library";
import { decks } from "@/data/questions";

export default function Home() {
  const { session } = useSession();
  const [course, setCourse] = useState<CourseId | "all">("cs1301");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "grid">("list");
  const [destination, setDestination] = useState<CourseId>("cs1301");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (localStorage.getItem("lecture-checks-view") === "grid") setView("grid");
  }, []);

  const matching = library.filter(({ id, course: key }) => {
    const { code, name } = courses[key];
    return (course === "all" || course === key) &&
      `${decks[id][0].title} ${code} ${name}`.toLowerCase().includes(query.trim().toLowerCase());
  }).sort((a, b) => b.day - a.day);

  const statusFor = (id: (typeof library)[number]["id"]) => {
    if (id === "lecture-9" || session.runs[id]?.length) return { label: "Taught", type: "done" };
    if (id === "lecture-10" && session.recapAdds.some((slide) => !session.versions[id]?.[0].questions.some((q) => q.id === `recap-${slide}`))) {
      return { label: "Recap ready to review", type: "recap" };
    }
    const count = session.versions[id]?.[0].questions.length ?? 0;
    return count > 0 ? { label: `${count} question slides`, type: "ready" } : { label: "Not taught yet", type: "draft" };
  };

  const actions = (id: (typeof library)[number]["id"]) => (
    <div className="library-actions">
      <Link href={`/open/${id}`}>Open in Google Slides ↗</Link>
      {(id === "lecture-9" || session.runs[id]?.length)
        ? <Link href={`/lectures/${id}/sessions`} className="btn btn-secondary post-lecture-link">Post Lecture Metrics</Link>
        : <button type="button" className="btn btn-secondary post-lecture-link" disabled title="No post-lecture metrics available">Post Lecture Metrics</button>}
    </div>
  );

  return (
    <PlatformChrome context="Fall 2026 · Teaching workspace">
      <main className="library">
        <header className="library-heading">
          <h1>Library</h1>
          <button className="btn btn-primary" onClick={() => {
            setDestination(course === "all" ? "cs1301" : course);
            dialog.current?.showModal();
          }}>+ Upload lecture</button>
        </header>
        <div className="library-layout">
          <nav className="library-courses" aria-label="Classes">
            <h2 className="sec-label">Classes</h2>
            <button aria-pressed={course === "all"} onClick={() => setCourse("all")}>
              <strong>All classes</strong><span>{library.length} decks</span>
            </button>
            {Object.entries(courses).map(([id, item]) => (
              <button key={id} aria-pressed={course === id} onClick={() => setCourse(id as CourseId)}>
                <strong>{item.code}</strong><span>{item.name}</span>
              </button>
            ))}
          </nav>
          <section className="library-results" aria-labelledby="library-course">
            <div className="library-toolbar">
              <div>
                <h2 id="library-course">{course === "all" ? "All classes" : `${courses[course].code} · ${courses[course].name}`}</h2>
                <p aria-live="polite">{matching.length} lecture {matching.length === 1 ? "deck" : "decks"}</p>
              </div>
              <div className="library-controls">
                <input type="search" aria-label="Search lectures" placeholder="Search lectures" value={query} onChange={(e) => setQuery(e.target.value)} />
                <div className="library-toggle" role="group" aria-label="Deck layout">
                  {(["list", "grid"] as const).map((layout) => (
                    <button key={layout} type="button" aria-label={`${layout === "list" ? "List" : "Grid"} view`} aria-pressed={view === layout} onClick={() => {
                      setView(layout);
                      localStorage.setItem("lecture-checks-view", layout);
                    }}>{layout === "list" ? "List" : "Grid"}</button>
                  ))}
                </div>
              </div>
            </div>
            {!matching.length ? <div className="library-empty">No lectures match your search. <button className="btn-text" onClick={() => setQuery("")}>Clear search</button></div> : view === "list" ? (
              <table className="library-table">
                <thead><tr><th scope="col">Lecture</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead>
                <tbody>{matching.map(({ id, course: key, date }) => {
                  const status = statusFor(id);
                  return <tr key={id}>
                    <th scope="row"><div className="library-deck-name"><DeckGlyph size={16} /><div>{decks[id][0].title}<small>{courses[key].code}</small></div></div></th>
                    <td className="library-date">{date}</td>
                    <td><span className={`library-status ${status.type}`}>{status.label}</span></td>
                    <td>{actions(id)}</td>
                  </tr>;
                })}</tbody>
              </table>
            ) : (
              <ul className="library-grid">{matching.map(({ id, course: key, date }) => {
                const status = statusFor(id);
                const [lecture, title] = decks[id][0].title.split(": ");
                return (
                  <li key={id}>
                    <div className={`library-cover ${key}`} aria-hidden="true">
                      <span>{courses[key].code} / {lecture}</span><strong>{title}</strong>
                    </div>
                    <div className="library-card-details">
                      <h3>{decks[id][0].title}</h3>
                      <p>{date} · <span className={`library-status ${status.type}`}>{status.label}</span></p>
                      {actions(id)}
                    </div>
                  </li>
                );
              })}</ul>
            )}
          </section>
        </div>
        <dialog ref={dialog} className="lecture-upload" aria-labelledby="upload-title">
          <div className="lecture-upload-heading">
            <div><p className="sec-label">Preview</p><h2 id="upload-title">Upload lecture</h2></div>
            <button className="btn-text" aria-label="Close upload preview" onClick={() => dialog.current?.close()}>×</button>
          </div>
          <label className="check-field">Class
            <select value={destination} onChange={(e) => setDestination(e.target.value as CourseId)}>
              {Object.entries(courses).map(([id, item]) => <option key={id} value={id}>{item.code} · {item.name}</option>)}
            </select>
          </label>
          <div className="lecture-drop-preview">
            <span aria-hidden="true">↑</span><strong>Drop a lecture deck here</strong>
            <button className="btn btn-secondary" disabled>Browse files</button><small>PowerPoint or PDF</small>
          </div>
          <p className="lecture-destination">Lectures will be uploaded to <strong>Lecture Checks / {courses[destination].code}</strong> in Google Drive.</p>
          <p className="check-muted">Preview only. No files will be selected or uploaded.</p>
          <div className="lecture-upload-actions">
            <button className="btn btn-secondary" onClick={() => dialog.current?.close()}>Cancel</button>
            <button className="btn btn-primary" disabled>Upload to Drive</button>
          </div>
        </dialog>
      </main>
    </PlatformChrome>
  );
}
