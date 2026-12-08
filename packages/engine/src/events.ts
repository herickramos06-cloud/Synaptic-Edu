import type { Stage } from "./progress";
import { STAGES } from "./progress";

/**
 * Registro de eventos de aprendizaje. Sin datos personales: solo un identificador de sesión
 * aleatorio, la hora y lo que pasó.
 */

export type EventType =
  | "session-start"
  | "stage-enter"
  | "stage-exit"
  | "answer"
  | "hint"
  | "tutor-message"
  | "misconception"
  | "connection-understood"
  | "interaction"
  | "review-scheduled"
  | "review-done"
  | "project-submitted"
  | "mastery-paused"
  | "mastery-achieved";

export type EventData = Record<string, string | number | boolean | null>;

export interface LearningEvent {
  id: string;
  sessionId: string;
  moduleId: string;
  at: string;
  stage: Stage | null;
  type: EventType;
  data?: EventData;
}

/** Un hueco mayor que esto entre eventos se considera inactividad y no suma tiempo. */
export const IDLE_CAP_MS = 5 * 60 * 1000;
/** Un hueco mayor que esto dentro de una etapa se marca como posible atasco. */
export const STUCK_GAP_MS = 2 * 60 * 1000;

export interface StageSummary {
  stage: Stage;
  activeMs: number;
  answers: number;
  correct: number;
  hints: number;
}

export interface SessionSummary {
  sessionId: string;
  startedAt: string | null;
  lastAt: string | null;
  activeMs: number;
  stages: StageSummary[];
  answers: number;
  correct: number;
  hints: number;
  tutorMessages: number;
  misconceptions: { id: string; count: number }[];
  connectionsUnderstood: string[];
  stuckMoments: { stage: Stage | null; at: string; gapMs: number; context: string | null }[];
}

export function summarizeSession(events: LearningEvent[]): SessionSummary {
  const sorted = [...events].sort((a, b) => a.at.localeCompare(b.at));
  const stages = new Map<Stage, StageSummary>(
    STAGES.map((s) => [s, { stage: s, activeMs: 0, answers: 0, correct: 0, hints: 0 }]),
  );
  const misconceptions = new Map<string, number>();
  const connections: string[] = [];
  const stuck: SessionSummary["stuckMoments"] = [];
  let activeMs = 0;
  let answers = 0;
  let correct = 0;
  let hints = 0;
  let tutorMessages = 0;
  let lastContext: string | null = null;

  sorted.forEach((e, idx) => {
    const own = e.data?.itemId ?? e.data?.stepId;
    if (e.type === "stage-enter") lastContext = null;
    if (own !== undefined && own !== null) lastContext = String(own);
    const next = sorted[idx + 1];
    if (next) {
      const gap = new Date(next.at).getTime() - new Date(e.at).getTime();
      const counted = Math.min(Math.max(gap, 0), IDLE_CAP_MS);
      activeMs += counted;
      if (e.stage) stages.get(e.stage)!.activeMs += counted;
      if (gap > STUCK_GAP_MS && e.stage && e.stage === next.stage && e.type !== "stage-exit") {
        stuck.push({ stage: e.stage, at: e.at, gapMs: gap, context: lastContext });
      }
    }
    const st = e.stage ? stages.get(e.stage) : undefined;
    switch (e.type) {
      case "answer":
        answers++;
        if (st) st.answers++;
        if (e.data?.result === "correct") {
          correct++;
          if (st) st.correct++;
        }
        break;
      case "hint":
        hints++;
        if (st) st.hints++;
        break;
      case "tutor-message":
        if (e.data?.role === "student") tutorMessages++;
        break;
      case "misconception": {
        const id = String(e.data?.misconception ?? "desconocido");
        misconceptions.set(id, (misconceptions.get(id) ?? 0) + 1);
        break;
      }
      case "connection-understood":
        if (e.data?.connectionId) connections.push(String(e.data.connectionId));
        break;
    }
  });

  return {
    sessionId: sorted[0]?.sessionId ?? "",
    startedAt: sorted[0]?.at ?? null,
    lastAt: sorted[sorted.length - 1]?.at ?? null,
    activeMs,
    stages: [...stages.values()],
    answers,
    correct,
    hints,
    tutorMessages,
    misconceptions: [...misconceptions.entries()]
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count),
    connectionsUnderstood: connections,
    stuckMoments: stuck,
  };
}
