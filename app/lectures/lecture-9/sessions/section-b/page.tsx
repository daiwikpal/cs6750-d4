"use client";

import { useState } from "react";
import { MetricsLayout, type MetricsTab } from "@/components/MetricsLayout";
import { PlatformChrome } from "@/components/PlatformChrome";
import { SlideRender, SlideThumbFit } from "@/components/Slides";
import { lecture9 } from "@/data/decks";
import { deckFooter } from "@/data/questions";

const signedIn = 48;
const results = [
  { slide: 6, answered: 46, correct: 29, unsure: 3 },
  { slide: 7, answered: 45, correct: 35, unsure: 2 },
  { slide: 13, answered: 42, correct: 30, unsure: 2 },
];

export default function SectionBMetrics() {
  const [tab, setTab] = useState<MetricsTab>("Content");
  const [selected, setSelected] = useState(6);
  const result = results.find((row) => row.slide === selected);

  return (
    <PlatformChrome>
      <MetricsLayout title="Lecture 9: Binary Search · Section B" date="Nov 11 · 2:00 PM" tab={tab} onTab={setTab}
        backHref="/lectures/lecture-9/sessions" backLabel="← Sessions"
        sidebar={<>
          <h2>{tab === "Content" ? lecture9[selected - 1].title : "Section B"}</h2>
          {tab === "Content" ? <p>{result ? `${result.correct} of ${result.answered} answered correctly.` : "No checkpoint results for this slide."}</p>
            : <p>{signedIn} students signed in · {results.length} checkpoints asked</p>}
          {tab === "Students" && <p>Only aggregate participation is available for this session.</p>}
        </>}>
        {tab === "Content" ? (
          <div className="metrics-slide-grid">
            {lecture9.map((slide) => {
              const row = results.find((item) => item.slide === slide.n);
              return <button key={slide.n} type="button" className="history-slide" aria-label={`${slide.n}. ${slide.title}`} aria-pressed={selected === slide.n} onClick={() => setSelected(slide.n)}>
                <span className="metrics-slide-number">{slide.n}</span>
                <div className="history-thumbnail"><SlideThumbFit><SlideRender slide={slide} deckLabel={deckFooter("lecture-9")} illus /></SlideThumbFit></div>
                {row && <span className="metrics-slide-tag">{row.correct} of {row.answered} correct</span>}
              </button>;
            })}
          </div>
        ) : <>
          <h2>{tab === "Lecture" ? "Question by question" : "Student participation"}</h2>
          <table className="history-table">
            <thead><tr><th scope="col">Topic</th><th scope="col">Answered</th><th scope="col">{tab === "Lecture" ? "Correct" : "Didn't answer"}</th><th scope="col">Not sure</th></tr></thead>
            <tbody>{results.map((row) => <tr key={row.slide}>
              <th scope="row">{lecture9[row.slide - 1].title}</th>
              <td>{row.answered} of {signedIn}</td><td>{tab === "Lecture" ? `${row.correct} of ${row.answered}` : signedIn - row.answered}</td><td>{row.unsure}</td>
            </tr>)}</tbody>
          </table>
        </>}
      </MetricsLayout>
    </PlatformChrome>
  );
}
