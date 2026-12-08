"use client";
import { createContext, useContext, useEffect, useMemo, useState, ReactNode, useCallback } from "react";
import type { Checkpoint } from "@/data/checkpoints";
import type { DeckId } from "@/data/questions";
import { defaultChoice, lectureMetrics, type NextChoice } from "@/data/metrics";

export type CpId = string;
export interface QuestionVersion { label: string; questions: Checkpoint[] }
export interface RunResult { question: Checkpoint; answered: number; correct: number; unsure: number; asked: boolean; rows: { text: string; count: number; correct?: boolean }[] }
export interface LectureRun { id: string; endedAt: string; signedIn: number; classSize: number; revisits: number; results: RunResult[] }

export interface Note { deck: string; slide: number; text: string }

export interface Session {
  versions: Partial<Record<DeckId, QuestionVersion[]>>;
  runs: Partial<Record<DeckId, LectureRun[]>>;
  nextChoices: Record<"q1" | "q2" | "q3", NextChoice>;
  retention: { index: number; off: boolean };
  tasSent: Record<string, { at: string; includeStudents: boolean }>;
  labels: Record<string, string>; // `${deck}:${qid}` -> edited misconception label
  notes: Note[];
}

const STORAGE_KEY = "lecture-checks-state-v2";

const fresh = (): Session => {
  const sectionA = lectureMetrics["lecture-9"].sections.a;
  const nextChoices = Object.fromEntries(
    sectionA.questions.map((q) => [q.id, defaultChoice(q, sectionA.signedIn)])
  ) as Session["nextChoices"];
  return {
    versions: {},
    runs: {},
    nextChoices,
    retention: { index: 0, off: false },
    tasSent: {},
    labels: {},
    notes: [],
  };
};

interface Ctx {
  session: Session;
  setSession: (fn: (s: Session) => Session) => void;
}

const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setS] = useState<Session>(fresh);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) setS({ ...fresh(), ...JSON.parse(raw) });
    } catch { /* ignore corrupt state */ }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session)); } catch { /* keep the in-memory session */ }
    }
  }, [session, loaded]);

  const setSession = useCallback((fn: (s: Session) => Session) => setS((s) => fn(s)), []);
  const v = useMemo(() => ({ session, setSession }), [session, setSession]);
  if (!loaded) return null;
  return <SessionCtx.Provider value={v}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("no session");
  return c;
}
