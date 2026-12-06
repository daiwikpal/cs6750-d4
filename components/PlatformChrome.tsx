import Link from "next/link";
import { ReactNode } from "react";

export function PlatformChrome({ children, context = "CS 1301: Intro to Computing · Fall 2026" }: { children: ReactNode; context?: string }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--surface)" }}>
      <div style={{ background: "var(--white)", borderBottom: "1px solid var(--line)", padding: "10px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--ink)", textDecoration: "none" }} aria-label="Lecture Checks home">
          <span aria-hidden style={{ width: 18, height: 18, background: "var(--teal)", borderRadius: 2, color: "var(--white)", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>✓</span>
          <span style={{ fontSize: 16, fontWeight: 700 }}>Lecture Checks</span>
        </Link>
        <span style={{ fontSize: 12, color: "var(--muted)", marginLeft: 6 }}>{context}</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14, fontSize: 12, color: "var(--muted)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span aria-hidden style={{ width: 8, height: 8, background: "var(--green)", display: "inline-block" }} />
            Google Drive · Demo
          </span>
          <span style={{ color: "var(--ink)" }}>Dr. Amanda Smith</span>
        </span>
      </div>
      <div style={{ flex: 1 }}>{children}</div>
    </div>
  );
}
