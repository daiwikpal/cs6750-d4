"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, ReactNode, useRef, useEffect } from "react";

export interface StripItem {
  key: string;
  num: string; // slide number or Q1/R1
  title: string;
  tag?: "NEW" | "REVISE";
  thumb?: ReactNode;
  header?: string; // muted uppercase topic row rendered before this item
}

export function DeckGlyph({ size = 18 }: { size?: number }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, background: "var(--slides-yellow)", display: "inline-flex", alignItems: "center", justifyContent: "center", borderRadius: 2, flexShrink: 0 }}
    >
      <span style={{ width: "58%", height: "68%", background: "var(--white)", display: "inline-block" }} />
    </span>
  );
}

const MENU_GREYED: Record<string, string[]> = {
  File: ["New", "Open", "Make a copy", "Download", "Rename"],
  Edit: ["Undo", "Redo", "Cut", "Copy", "Paste"],
  View: ["Slideshow", "Presenter view", "Zoom", "Grid view"],
  Insert: ["Image", "Text box", "New slide", "Comment"],
  Slide: ["New slide", "Duplicate slide", "Delete slide", "Apply layout"],
};

function Menu({ label, items, onAction }: { label: string; items: { label: string; greyed?: boolean; action?: () => void }[]; onAction?: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        style={{ background: open ? "var(--surface)" : "none", border: "none", fontSize: 13, padding: "3px 7px", borderRadius: 4, color: "var(--ink)" }}
      >
        {label}
      </button>
      {open && (
        <div style={{ position: "absolute", top: "100%", left: 0, background: "var(--white)", border: "1px solid var(--line)", borderRadius: 4, minWidth: 190, zIndex: 30, padding: "4px 0" }}>
          {items.map((it) => (
            <button
              key={it.label}
              disabled={it.greyed}
              onClick={() => { setOpen(false); it.action?.(); }}
              style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", padding: "6px 14px", fontSize: 13, color: it.greyed ? "var(--muted)" : "var(--ink)", cursor: it.greyed ? "default" : "pointer" }}
            >
              {it.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function SlidesChrome({
  title,
  strip,
  selected,
  onSelect,
  sidebar,
  sidebarOpen,
  onOpenExtension,
  canvas,
  stripTags,
  railActive,
  onRail,
  presentHref,
}: {
  title: string;
  strip: StripItem[];
  selected: string;
  onSelect: (key: string) => void;
  sidebar?: ReactNode;
  sidebarOpen: boolean;
  onOpenExtension?: () => void;
  canvas: ReactNode;
  stripTags?: Record<string, string>;
  railActive?: string;
  onRail?: (k: string) => void;
  presentHref?: string;
}) {
  const router = useRouter();
  const menus = Object.keys(MENU_GREYED);
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stripRef.current?.querySelector(`[data-strip="${CSS.escape(selected)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [selected]);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--white)" }}>
      {/* Title bar */}
      <div style={{ borderBottom: "1px solid var(--line)", padding: "8px 14px 6px", display: "flex", alignItems: "center", gap: 10 }}>
        <Link href="/" aria-label="Slides home" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ink)" }}>
          <DeckGlyph />
        </Link>
        <div>
          <div style={{ fontSize: 18, display: "flex", alignItems: "baseline", gap: 8 }}>
            {title}
            <span style={{ fontSize: 11, color: "var(--muted)" }}>Saved to Drive</span>
          </div>
          <div style={{ display: "flex", gap: 2, marginTop: 2 }}>
            {menus.map((m) => (
              <Menu key={m} label={m} items={MENU_GREYED[m].map((i) => ({ label: i, greyed: true }))} />
            ))}
            <Menu
              label="Extensions"
              items={[{ label: "Lecture Checks ▸ Open", action: onOpenExtension }, { label: "Add-ons", greyed: true }, { label: "Get add-ons", greyed: true }]}
            />
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <button disabled style={{ fontSize: 13, color: "var(--muted)", border: "1px solid var(--line)", background: "var(--surface)", borderRadius: 4, padding: "4px 14px", cursor: "default" }}>Share</button>
          <Menu
            label="Slideshow ▾"
            items={[
              { label: "Presenter view", greyed: !presentHref, action: () => { if (presentHref) router.push(presentHref); } },
              { label: "Start from beginning", greyed: true },
            ]}
          />
        </div>
      </div>
      {/* Toolbar */}
      <div style={{ height: 36, background: "var(--surface)", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", gap: 14, padding: "0 14px", color: "var(--muted)", fontSize: 13 }}>
        <span aria-hidden>↶</span>
        <span aria-hidden>↷</span>
        <span>100%</span>
        <span aria-hidden>▾</span>
        <span aria-hidden style={{ borderLeft: "1px solid var(--line)", height: 18, margin: "0 2px" }} />
        <span aria-hidden>＋</span>
        <span aria-hidden>▭</span>
        <span aria-hidden>T</span>
        <span aria-hidden style={{ borderLeft: "1px solid var(--line)", height: 18, margin: "0 2px" }} />
        <span aria-hidden style={{ fontWeight: 700 }}>B</span>
        <span aria-hidden style={{ fontStyle: "italic" }}>I</span>
        <span aria-hidden style={{ textDecoration: "underline" }}>U</span>
        <span aria-hidden>A▾</span>
        <span aria-hidden style={{ borderLeft: "1px solid var(--line)", height: 18, margin: "0 2px" }} />
        <span aria-hidden>≡</span>
        <span aria-hidden>•≡</span>
        <span aria-hidden style={{ borderLeft: "1px solid var(--line)", height: 18, margin: "0 2px" }} />
        <span aria-hidden>⤡</span>
        <span aria-hidden>⌗</span>
      </div>
      {/* Body */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Filmstrip */}
        <div ref={stripRef} style={{ width: 180, borderRight: "1px solid var(--line)", overflowY: "auto", padding: "8px 6px 8px 8px", flexShrink: 0 }}>
          {strip.map((it) => (
            <div key={it.key} data-strip={it.key}>
            {it.header && <div style={{ fontSize: 8, fontWeight: 700, letterSpacing: "0.08em", color: "var(--muted)", textTransform: "uppercase", margin: "8px 0 4px" }}>{it.header}</div>}
            <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
              <div style={{ width: 20, fontSize: 10, color: "var(--muted)", paddingTop: 4, textAlign: "right", flexShrink: 0 }}>{it.num}</div>
              <div style={{ flex: 1 }}>
                <button
                  onClick={() => onSelect(it.key)}
                  aria-current={selected === it.key}
                  style={{
                    width: "100%",
                    aspectRatio: "16/9",
                    border: selected === it.key ? "2px solid var(--teal)" : "1px solid var(--line)",
                    background: selected === it.key ? "var(--teal-soft)" : "var(--white)",
                    borderRadius: 2,
                    fontSize: 10,
                    padding: it.thumb ? 0 : 3,
                    textAlign: it.thumb ? "left" : "center",
                    display: it.thumb ? "block" : "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "var(--ink)",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  {it.thumb ?? it.title}
                </button>
                {it.tag && (
                  <div style={{ fontSize: 9, fontWeight: 700, color: it.tag === "NEW" ? "var(--teal)" : "var(--amber)", background: it.tag === "NEW" ? "var(--teal-soft)" : "var(--amber-soft)", borderRadius: 2, padding: "1px 4px", display: "inline-block", marginTop: 2 }}>
                    {it.tag}
                  </div>
                )}
              </div>
            </div>
            </div>
          ))}
        </div>
        {/* Canvas */}
        <div style={{ flex: 1, background: "var(--surface)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, minWidth: 0 }}>
          {canvas}
        </div>
        {/* Sidebar */}
        {sidebarOpen && (
          <div style={{ width: 360, borderLeft: "1px solid var(--line)", background: "var(--white)", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }} className="fade-in">
            {sidebar}
          </div>
        )}
        {/* Add-on rail */}
        <div style={{ width: 48, borderLeft: "1px solid var(--line)", background: "var(--white)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 8, gap: 8, flexShrink: 0 }}>
          <RailBtn k="calendar" label="Ca" bg="#1A73E8" fg="var(--white)" tip="Calendar" active={railActive} onSelect={onRail} />
          <RailBtn k="keep" label="K" bg="#F4B400" fg="var(--ink)" tip="Keep" active={railActive} onSelect={onRail} />
          <RailBtn k="tasks" label="T" bg="#1A73E8" fg="var(--white)" tip="Tasks" active={railActive} onSelect={onRail} />
          <div style={{ width: 28, borderTop: "1px solid var(--line)", margin: "2px 0" }} />
          <RailBtn k="lc" label="✓" bg="var(--teal)" fg="var(--white)" tip="Lecture Checks" active={railActive} onSelect={onRail} />
          <button disabled aria-label="Get add-ons" title="Get add-ons" style={{ width: 28, height: 28, border: "1px solid var(--line)", borderRadius: 2, background: "var(--surface)", color: "var(--muted)", fontSize: 13, cursor: "default" }}>+</button>
        </div>
      </div>
    </div>
  );
}

function RailBtn({ k, label, bg, fg, tip, active, onSelect }: { k: string; label: string; bg: string; fg: string; tip: string; active?: string; onSelect?: (k: string) => void }) {
  return (
    <button
      aria-label={tip}
      title={tip}
      onClick={() => onSelect?.(k)}
      style={{ width: 28, height: 28, borderRadius: 2, background: bg, color: fg, fontWeight: 700, fontSize: 11, border: active === k ? "2px solid var(--teal)" : "none", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
    >
      {label}
    </button>
  );
}

