"use client";
import { useEffect, useState } from "react";

export function ViewportGate({ children }: { children: React.ReactNode }) {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const check = () => setNarrow(window.innerWidth < 1024);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  if (narrow) {
    return (
      <div style={{ padding: 40, fontSize: 15 }}>
        <strong>Please open on a laptop or desktop</strong>
        <p style={{ color: "var(--muted)" }}>This prototype needs a window at least 1024 px wide.</p>
      </div>
    );
  }
  return <>{children}</>;
}
