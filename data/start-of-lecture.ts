import type { Session } from "@/components/Session";
import { choiceMinutes, lectureMetrics, retentionCandidates, signal, startQuestionFor, topicNames, type NextChoice } from "./metrics";

export type QuestionId = keyof Session["nextChoices"];
export const questionIds: QuestionId[] = ["q1", "q2", "q3"];

export function startItems(session: Pick<Session, "nextChoices" | "retention">) {
  const section = lectureMetrics["lecture-9"].sections.a;
  const items = questionIds.flatMap((id) => {
    const kind = session.nextChoices[id];
    if (kind === "None") return [];
    const q = section.questions.find((q) => q.id === id)!;
    return [{
      key: id as string, choiceId: id as QuestionId | undefined, kind, topic: topicNames[id],
      minutes: choiceMinutes[kind], question: { ...startQuestionFor[id], startKind: kind },
      description: kind === "Recap" ? "Re-show the source slide, then re-ask with new numbers" : "Re-ask with new numbers",
      sidebar: kind === "Recap" ? `Re-show slide ${q.slide}, then re-ask with new numbers` :
        signal(q.answered, section.signedIn) === "weak" ? `${q.answered} of ${section.signedIn} answered last time` : `${q.correct} of ${q.answered} correct last time`,
    }];
  });
  const prior = lectureMetrics["lecture-7"].sections.a;
  const candidates = retentionCandidates.map((item) => {
    const result = item.topic === prior.retention?.topic ? prior.retention.points.at(-1)! : prior.questions[0];
    return { ...item, lastDay: Number(prior.date.match(/Nov (\d+)/)?.[1]), score: result.correct / result.answered };
  })
    .filter((item) => 13 - item.lastDay >= 7 && !items.some((planned) => planned.topic === item.topic))
    .sort((a, b) => a.score - b.score || a.lastDay - b.lastDay);
  const candidate = candidates[session.retention.index % candidates.length];
  if (candidate && !session.retention.off) {
    const description = `Retention check, last asked in ${candidate.lastAsked}`;
    items.push({ key: `retention:${candidate.topic}`, choiceId: undefined, kind: "Re-ask", topic: candidate.topic, minutes: 1,
      question: { ...candidate.question, startKind: "Re-ask", retention: true }, description, sidebar: description });
  }
  return items;
}

export const nextOptions: NextChoice[] = ["Recap", "Re-ask", "None"];
