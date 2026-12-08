"use client";
import { createContext, useContext, useMemo, useRef, useState, ReactNode, useCallback } from "react";
import type { Checkpoint } from "@/data/checkpoints";
import type { DeckId } from "@/data/questions";

export type CpId = string;
export type CpStatus = "pending" | "asked" | "skipped" | "not-asked";
export interface QuestionVersion { label: string; questions: Checkpoint[] }
export interface RunResult { question: Checkpoint; answered: number; correct: number; unsure: number; asked: boolean; rows: { text: string; count: number; correct?: boolean }[] }
export interface LectureRun { id: string; endedAt: string; signedIn: number; classSize: number; revisits: number; results: RunResult[] }

export interface Note { slide: number; text: string }

export interface Session {
  versions: Partial<Record<DeckId, QuestionVersion[]>>;
  runs: Partial<Record<DeckId, LectureRun[]>>;
  recapStatus: "pending" | "approved" | "skipped";
  inserted: Record<CpId, boolean>;
  alt: Record<string, boolean>;
  q1BFixed: boolean; // false => choice B still says "100"
  classRun: boolean;
  classEnded: boolean;
  itemStatus: Record<CpId, CpStatus>;
  revisitDone: boolean;
  mayaAnsweredQ1: boolean;
  recapAdds: number[]; // lecture-9 slides added to lecture 10 recap
  recapDrop: boolean; // professor dropped a skipped recap from lecture 10
  notes: Note[];
  invited: boolean;
  l10Recap: "pending" | "approved" | "skipped";
}

const fresh = (): Session => ({
  versions: {},
  runs: {},
  recapStatus: "pending",
  inserted: { r1: false, q1: false, q2: false, q3: false },
  alt: {},
  q1BFixed: false,
  classRun: false,
  classEnded: false,
  itemStatus: { r1: "pending", q1: "pending", q2: "pending", q3: "pending" },
  revisitDone: false,
  mayaAnsweredQ1: false,
  recapAdds: [],
  recapDrop: false,
  notes: [],
  invited: false,
  l10Recap: "pending",
});

interface Ctx {
  session: Session;
  setSession: (fn: (s: Session) => Session) => void;
  ensure: (key: string) => boolean; // true => just seeded (fresh for this route)
  seedTask1: () => void;
  seedClassRun: () => void;
}

const SessionCtx = createContext<Ctx | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setS] = useState<Session>(fresh);
  const visited = useRef<Set<string>>(new Set());

  const setSession = useCallback((fn: (s: Session) => Session) => setS((s) => fn(s)), []);

  // Returns true the first time a key is seen; callers apply their seed then.
  const ensure = useCallback((key: string) => {
    if (visited.current.has(key)) return false;
    visited.current.add(key);
    return true;
  }, []);

  const seedTask1 = useCallback(() => {
    setS((s) => ({
      ...s,
      recapStatus: s.recapStatus === "pending" ? "approved" : s.recapStatus,
      inserted: { r1: s.recapStatus !== "skipped" ? true : s.inserted.r1, q1: true, q2: true, q3: true },
      q1BFixed: true,
    }));
  }, [setS]);

  const seedClassRun = useCallback(() => {
    setS((s) => ({
      ...s,
      recapStatus: "approved",
      inserted: { r1: true, q1: true, q2: true, q3: true },
      q1BFixed: true,
      classRun: true,
      classEnded: true,
      itemStatus: { r1: "asked", q1: "asked", q2: "asked", q3: "asked" },
      revisitDone: true,
      mayaAnsweredQ1: true,
    }));
  }, [setS]);

  const v = useMemo(() => ({ session, setSession, ensure, seedTask1, seedClassRun }), [session, setSession, ensure, seedTask1, seedClassRun]);
  return <SessionCtx.Provider value={v}>{children}</SessionCtx.Provider>;
}

export function useSession() {
  const c = useContext(SessionCtx);
  if (!c) throw new Error("no session");
  return c;
}
