import * as React from "react";
import { Checkpoint } from "@/data/checkpoints";
import { Slide } from "@/data/decks";

export function CpTag({ n }: { n: string }) {
  return (
    <span style={{ background: "var(--ink)", color: "var(--white)", fontSize: 10, fontWeight: 700, letterSpacing: 1, padding: "4px 10px", display: "inline-block" }}>
      {n}
    </span>
  );
}

export interface ResultRow {
  key: string;
  label: string; // choice letter or value
  text: string; // answer text
  count: number;
  correct?: boolean;
  amber?: boolean;
}

export function ResultsTable({ rows, max, small }: { rows: ResultRow[]; max: number; small?: boolean }) {
  const fs = small ? 11 : 12;
  return (
    <table style={{ borderCollapse: "collapse", width: "100%", fontSize: fs }}>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key}>
            <td style={{ padding: "4px 6px 4px 0", width: 18, fontWeight: 700 }}>{r.label}</td>
            <td style={{ padding: "4px 8px", color: "var(--ink)" }}>{r.text}</td>
            <td style={{ padding: "4px 8px", width: small ? 70 : 110 }}>
              <div style={{ width: small ? 70 : 110, background: "var(--track)", height: small ? 10 : 14 }}>
                <div
                  role="img"
                  aria-label={`${r.count} students`}
                  style={{
                    height: "100%",
                    width: Math.round((r.count / max) * (small ? 70 : 110)),
                    background: r.correct ? "var(--green)" : r.amber ? "var(--amber)" : r.key === "NS" ? "var(--track)" : "#D1D5DB",
                  }}
                />
              </div>
            </td>
            <td style={{ padding: "4px 0", width: small ? 82 : 96, textAlign: "right", whiteSpace: "nowrap" }}>{r.count} student{r.count === 1 ? "" : "s"}</td>
            <td style={{ padding: "4px 0 4px 8px", width: small ? 60 : 80, color: "var(--green)", fontWeight: 700, fontSize: fs }}>
              {r.correct ? "✓ Correct" : ""}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ---------- Themed course-deck slide ---------- */

const CELL: React.CSSProperties = {
  border: "1px solid var(--line)", padding: "3px 7px", fontSize: 12, background: "var(--white)",
};

function HalvingRow() {
  const nums = [3, 7, 12, 19, 24, 31, 37, 42, 50, 58, 66];
  return (
    <div style={{ margin: "14px 0" }}>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 4 }}>Sorted list, target 37</div>
      <div style={{ display: "flex", gap: 4 }}>
        {nums.map((n, i) => {
          const mid = i === 5;
          const kept = i >= 5;
          return (
            <span key={i} style={{ ...CELL, fontWeight: mid ? 700 : 400, border: mid ? "2px solid var(--navy)" : "1px solid var(--line)", opacity: kept ? 1 : 0.35, background: n === 37 ? "var(--teal-soft)" : "var(--white)", position: "relative" }}>
              {n}
              {n === 37 && <span style={{ position: "absolute", top: -16, left: "50%", transform: "translateX(-50%)", fontSize: 9, color: "var(--gold)", fontWeight: 700 }}>37?</span>}
            </span>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
        <span style={{ fontSize: 11, color: "var(--muted)", width: "45%" }}>← discarded (all &lt; 37)</span>
        <span style={{ fontSize: 11, color: "var(--navy)", fontWeight: 700 }}>keep this half</span>
      </div>
    </div>
  );
}

function HalvingStrip() {
  const steps = ["1,000,000", "500,000", "250,000", "…", "1"];
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 16 }}>
      {steps.map((s, i) => (
        <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ border: "1px solid var(--navy)", color: "var(--navy)", borderRadius: 2, padding: "3px 8px", fontSize: 12, fontWeight: 700 }}>{s}</span>
          {i < steps.length - 1 && <span style={{ color: "var(--gold)", fontWeight: 700 }}>→</span>}
        </span>
      ))}
    </div>
  );
}

function WorkedExample() {
  const rows = [
    { lo: 0, hi: 10, mid: 5, note: "mid = 31 < 37" },
    { lo: 6, hi: 10, mid: 8, note: "mid = 50 > 37" },
    { lo: 6, hi: 7, mid: 6, note: "mid = 37 ✓ found" },
  ];
  const nums = [3, 7, 12, 19, 24, 31, 37, 42, 50, 58, 66];
  return (
    <div style={{ margin: "14px 0", display: "flex", flexDirection: "column", gap: 8 }}>
      {rows.map((r, ri) => (
        <div key={ri} style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {nums.map((n, i) => {
            const inRange = i >= r.lo && i <= r.hi;
            return <span key={i} style={{ ...CELL, padding: "2px 6px", fontSize: 11, opacity: inRange ? 1 : 0.3, border: i === r.mid ? "2px solid var(--navy)" : "1px solid var(--line)", background: n === 37 && ri === 2 ? "var(--teal-soft)" : "var(--white)" }}>{n}</span>;
          })}
          <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: 8 }}>{r.note}</span>
        </div>
      ))}
    </div>
  );
}

function CallStackDiagram() {
  return (
    <div style={{ display: "flex", gap: 24, marginTop: 14, alignItems: "flex-start" }}>
      <div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Recursive: call stack</div>
        {["search(6,7)", "search(6,10)", "search(0,10)"].map((f, i) => (
          <div key={i} style={{ border: "1px solid var(--navy)", color: "var(--navy)", fontSize: 11, padding: "4px 10px", marginBottom: 3, borderRadius: 2, width: 110, background: i === 0 ? "var(--teal-soft)" : "var(--white)" }}>{f}</div>
        ))}
        <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>each call adds a frame</div>
      </div>
      <div>
        <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 4 }}>Iterative: one loop</div>
        <div style={{ border: "1px solid var(--gold)", borderRadius: 2, padding: "8px 12px", fontSize: 11, color: "var(--ink)", width: 130 }}>
          while lo ≤ hi:<br />&nbsp;&nbsp;mid = (lo+hi)/2<br />&nbsp;&nbsp;…
        </div>
        <div style={{ fontSize: 10, color: "var(--muted)", marginTop: 2 }}>a few variables only</div>
      </div>
    </div>
  );
}

export function SlideRender({ slide, deckLabel, number, illus }: { slide: Slide; deckLabel: string; number?: number; illus?: boolean }) {
  const n = slide.n;
  const kind = slide.kind ?? (n === 1 ? "title" : "content");
  const footer = (light?: boolean) => (
    <div style={{ borderTop: `1px solid ${light ? "rgba(255,255,255,0.25)" : "var(--track)"}`, padding: "4px 12px", fontSize: 9, color: light ? "#C9D4E4" : "var(--muted)", display: "flex", justifyContent: "space-between" }}>
      <span>{deckLabel}</span>
      <span>{number ?? n}</span>
    </div>
  );
  if (kind === "title") {
    return (
      <div style={{ width: "100%", aspectRatio: "16/9", background: "var(--navy)", border: "1px solid var(--line)", position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, padding: "0 44px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: "var(--white)", lineHeight: 1.2 }}>{slide.title}</div>
          <div style={{ width: 90, height: 3, background: "var(--gold)", margin: "14px 0" }} />
          <div style={{ fontSize: 13, color: "#C9D4E4" }}>{deckLabel.split(", ")[0]}, Dr. Amanda Smith</div>
        </div>
        {footer(true)}
      </div>
    );
  }
  if (kind === "section") {
    return (
      <div style={{ width: "100%", aspectRatio: "16/9", background: "var(--sand)", border: "1px solid var(--line)", position: "relative", display: "flex", flexDirection: "column" }}>
        <div style={{ flex: 1, padding: "0 44px", display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontSize: 84, fontWeight: 700, color: "var(--gold)", lineHeight: 1 }}>{slide.sec}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--navy)" }}>{slide.title}</div>
        </div>
        {footer()}
      </div>
    );
  }
  return (
    <div style={{ width: "100%", aspectRatio: "16/9", background: "var(--white)", border: "1px solid var(--line)", position: "relative", display: "flex", flexDirection: "column" }}>
      <div style={{ width: 4, background: "var(--navy)", position: "absolute", left: 0, top: 0, bottom: 0 }} />
      <div style={{ flex: 1, padding: "16px 30px 0" }}>
        {slide.topic && <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.12em", color: "var(--muted)", marginBottom: 4 }}>{slide.topic.replace(" · ", " ")}</div>}
        <div style={{ fontSize: 21, fontWeight: 700, color: "var(--navy)" }}>{slide.title}</div>
        <div style={{ width: 64, height: 3, background: "var(--gold)", margin: "6px 0 10px" }} />
        {slide.code && (
          <pre style={{ margin: "2px 0 8px", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 4, padding: "8px 12px", fontSize: 11, lineHeight: 1.45, fontFamily: "'Courier New', monospace", color: "var(--ink)", overflow: "hidden" }}>
            {slide.code.join("\n")}
          </pre>
        )}
        {illus && n === 3 && <LinearRow />}
        {illus && n === 5 && <HalvingRow />}
        {illus && n === 6 && slide.bullets && (
          <>
            <BulletList items={slide.bullets} fs={13} gap={7} />
            <HalvingStrip />
          </>
        )}
        {illus && n === 7 && <WorkedExample />}
        {illus && n === 13 && slide.bullets && (
          <>
            <BulletList items={slide.bullets} fs={12} gap={5} />
            <CallStackDiagram />
          </>
        )}
        {slide.bullets && !(illus && [6, 13].includes(n)) && <BulletList items={slide.bullets} fs={slide.code ? 12 : 15} gap={slide.code ? 6 : 12} />}
      </div>
      {footer()}
    </div>
  );
}

function BulletList({ items, fs, gap }: { items: string[]; fs: number; gap: number }) {
  return (
    <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
      {items.map((b, i) => (
        <li key={i} style={{ fontSize: fs, marginBottom: gap, display: "flex", gap: 10, alignItems: "baseline" }}>
          <span aria-hidden style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--navy)", display: "inline-block", flexShrink: 0 }} />{b}
        </li>
      ))}
    </ul>
  );
}

function LinearRow() {
  const nums = [3, 7, 12, 19, 24, 31, 37, 42, 50];
  return (
    <div style={{ display: "flex", gap: 4, marginTop: 10, alignItems: "center" }}>
      {nums.map((n, i) => (
        <span key={i} style={{ position: "relative", ...CELL, padding: "3px 7px", fontSize: 12, background: n === 37 ? "var(--teal-soft)" : "var(--white)" }}>
          {n}
          {i === 0 && <span style={{ position: "absolute", top: -15, left: 0, fontSize: 10, color: "var(--navy)", fontWeight: 700 }}>→ check 1st, 2nd, 3rd…</span>}
        </span>
      ))}
      <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: 8 }}>…up to 1,000,000 checks</span>
    </div>
  );
}

export function CheckpointSlideRender({ cp, status, choiceTexts, number, deckLabel = "CS 1301, Lecture 9, Dr. Amanda Smith" }: { cp: Checkpoint; status: string; choiceTexts?: Record<string, string>; number?: string; deckLabel?: string }) {
  const isRecap = !!cp.recapFrom;
  const bg = isRecap ? "var(--recap)" : "var(--quiz)";
  return (
    <div style={{ width: "100%", aspectRatio: "16/9", background: bg, border: "1px solid var(--line)", position: "relative", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, padding: "16px 30px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <span style={{ background: "var(--white)", color: bg, fontSize: 10, fontWeight: 700, letterSpacing: 1, padding: "4px 10px" }}>
            {isRecap ? `${cp.retention ? "Retention check" : cp.startKind ?? "Recap"} from ${cp.recapFrom}`.toUpperCase() : cp.label.split(" (")[0].toUpperCase()}
          </span>
          <span style={{ fontSize: 11, color: "#BFE6E0" }}>{status}</span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, margin: "14px 0 16px", maxWidth: "88%", color: "var(--white)" }}>{cp.question}</div>
        {cp.kind === "mc" && cp.choices ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {cp.choices.map((c) => (
              <div key={c.letter} style={{ border: "1px solid rgba(255,255,255,0.35)", background: "var(--white)", padding: "9px 12px", fontSize: 13, display: "flex", gap: 8, alignItems: "center", color: "var(--ink)" }}>
                <span style={{ fontSize: 11, fontWeight: 700, border: `1px solid ${bg}`, color: bg, padding: "1px 6px", borderRadius: 2 }}>{c.letter}</span>
                {choiceTexts?.[c.letter] ?? c.text}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ border: "1px solid rgba(255,255,255,0.35)", background: "var(--white)", padding: "14px", fontSize: 13, color: "var(--ink)", textAlign: "center" }}>
            Type a number on your clicker, then press Send
          </div>
        )}
      </div>
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.25)", padding: "4px 12px", fontSize: 9, color: "#BFE6E0", display: "flex", justifyContent: "space-between" }}>
        <span>{deckLabel}</span>
        <span>{number ?? ""}</span>
      </div>
    </div>
  );
}

export function SlideThumb({ children, width }: { children: React.ReactNode; width: number }) {
  const scale = width / 640;
  return (
    <div style={{ width, height: Math.round(width * 9 / 16), overflow: "hidden", position: "relative" }}>
      <div style={{ width: 640, height: 360, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

export function SlideThumbFit({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [w, setW] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ width: "100%", aspectRatio: "16/9", overflow: "hidden", position: "relative" }}>
      {w > 0 && <div style={{ position: "absolute", top: 0, left: 0, width: 640, height: 360, transform: `scale(${w / 640})`, transformOrigin: "top left" }}>{children}</div>}
    </div>
  );
}
