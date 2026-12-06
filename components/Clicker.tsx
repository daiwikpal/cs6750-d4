"use client";
import { useRef, useState } from "react";

export type ClickerKey = "A" | "B" | "C" | "D" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "0" | "Clear" | "Send" | "NotSure" | "SignOut";

export function Clicker({
  status,
  statusColor,
  idLabel,
  headline,
  subline,
  mcEnabled,
  onPress,
  onFocusChange,
}: {
  status: string;
  statusColor: string;
  idLabel: string;
  headline: string;
  subline: string;
  mcEnabled: boolean;
  onPress: (k: ClickerKey) => void;
  onFocusChange?: (f: boolean) => void;
}) {
  const [pressed, setPressed] = useState<ClickerKey | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const press = (k: ClickerKey) => {
    setPressed(k);
    setTimeout(() => setPressed(null), 100);
    onPress(k);
  };

  const abcdTop: Record<string, string> = { A: "#0F766E", B: "#B45309", C: "#1E3A5F", D: "#4D7C0F" };
  const keyStyle = (k: ClickerKey, disabled?: boolean): React.CSSProperties => ({
    border: "1px solid #C9CCD1",
    borderTop: abcdTop[k] ? `3px solid ${abcdTop[k]}` : "1px solid #C9CCD1",
    borderRadius: 6,
    background: pressed === k ? "#E2E5E9" : "#F7F7F5",
    minHeight: 44,
    fontSize: 16,
    fontWeight: 700,
    color: "#1F2937",
    opacity: disabled ? 0.4 : 1,
    cursor: disabled ? "default" : "pointer",
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (["a", "b", "c", "d"].includes(k) && mcEnabled) { e.preventDefault(); press(k.toUpperCase() as ClickerKey); }
    else if (/^[0-9]$/.test(k)) { e.preventDefault(); press(k as ClickerKey); }
    else if (k === "enter") { e.preventDefault(); press("Send"); }
    else if (k === "backspace") { e.preventDefault(); press("Clear"); }
    else if (k === "n") { e.preventDefault(); press("NotSure"); }
  };

  const renderKey = (k: ClickerKey, disabled?: boolean) => (
    <button key={k} aria-disabled={disabled} disabled={disabled} onClick={() => press(k)} style={keyStyle(k, disabled)} tabIndex={-1}>
      {k === "NotSure" ? "Not sure" : k}
    </button>
  );

  return (
    <div
      ref={ref}
      tabIndex={0}
      role="group"
      aria-label="Student clicker"
      onKeyDown={onKeyDown}
      onFocus={() => onFocusChange?.(true)}
      onBlur={() => onFocusChange?.(false)}
      onMouseDown={() => ref.current?.focus()}
      style={{ width: 300, height: 560, background: "var(--device)", border: "1.5px solid #1F2328", borderRadius: 28, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10 }}
    >
      {/* Screen */}
      <div style={{ border: "1px solid #14181D", borderRadius: 4, background: "var(--lcd)", padding: "8px 10px", minHeight: 100, color: "#1F2937" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10 }}>
          <span style={{ color: statusColor, fontWeight: 700 }}>{status}</span>
          <span style={{ color: "#4B5563" }}>{idLabel}</span>
        </div>
        <div style={{ textAlign: "center", marginTop: 14 }}>
          <div style={{ fontSize: 16, fontWeight: 700, whiteSpace: "pre-line" }}>{headline}</div>
          <div style={{ fontSize: 12, color: "#374151", marginTop: 6, whiteSpace: "pre-line" }}>{subline}</div>
        </div>
      </div>
      {/* ABCD */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 8 }}>
        {(["A", "B", "C", "D"] as ClickerKey[]).map((k) => renderKey(k, !mcEnabled))}
      </div>
      {/* Number pad */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
        {(["1", "2", "3", "4", "5", "6", "7", "8", "9", "Clear", "0", "Send"] as ClickerKey[]).map((k) => renderKey(k))}
      </div>
      {renderKey("NotSure")}
      <button
        onClick={() => press("SignOut")}
        tabIndex={-1}
        style={{ border: "1px solid #C9CCD1", borderRadius: 6, background: "#F7F7F5", fontSize: 12, color: "#4B5563", padding: "6px 0" }}
      >
        Sign out
      </button>
      <div aria-hidden style={{ textAlign: "center", fontSize: 9, letterSpacing: "0.14em", color: "#5A616B", fontWeight: 700, marginTop: 2 }}>
        LECTURE&nbsp;CHECKS
      </div>
    </div>
  );
}
