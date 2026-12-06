import Link from "next/link";
import type { ReactNode } from "react";

export const metricsTabs = ["Content", "Lecture", "Students"] as const;
export type MetricsTab = (typeof metricsTabs)[number];

export function MetricsLayout({ title, date, tab, onTab, children, sidebar, backHref = "/", backLabel = "← All lectures" }: {
  title: string; date: string; tab: MetricsTab; onTab: (tab: MetricsTab) => void; children: ReactNode; sidebar: ReactNode;
  backHref?: string; backLabel?: string;
}) {
  return (
    <main className="metrics-layout">
      <header className="metrics-header">
        <Link href={backHref}>{backLabel}</Link>
        <h1>{title}</h1>
        <span>Post Lecture Metrics · {date}</span>
        <div className="metrics-tabs" role="group" aria-label="Metrics view">
          {metricsTabs.map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => onTab(name)}>{name}</button>)}
        </div>
      </header>
      <div className="metrics-columns">
        <section className="metrics-main">{children}</section>
        <aside className="metrics-sidebar">{sidebar}</aside>
      </div>
    </main>
  );
}
