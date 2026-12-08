import type { Module } from "@repo/content";
import type { ItemRecord } from "./mastery";
import type { ReviewSlot } from "./spacing";

/** El diagnóstico se hace una vez; las otras 6 etapas se repiten en cada módulo. */
export const STAGES = [
  "diagnostico",
  "activacion",
  "exposicion",
  "verificacion",
  "conexion",
  "espaciado",
  "proyecto",
] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_LABELS: Record<Stage, string> = {
  diagnostico: "Diagnóstico",
  activacion: "Activación",
  exposicion: "Exploración",
  verificacion: "Verificación",
  conexion: "Conexiones",
  espaciado: "Repaso",
  proyecto: "Proyecto",
};

export interface ActiveItem {
  itemId: string;
  errors: number;
  hinted: boolean;
  misconceptions: string[];
}

export interface ProjectSubmission {
  situationId: string;
  variable: string;
  meaning: string;
  expression: string;
  values: { input: number; output: number }[];
  tutorFeedback?: string;
  submittedAt: string;
}

export interface ModuleProgress {
  version: 1;
  moduleId: string;
  sessionId: string;
  startedAt: string;
  updatedAt: string;
  stage: Stage | "completado";
  completedStages: Stage[];
  /** `weak` aparece cuando se respondieron todas las preguntas. */
  diagnostic?: { answers: Record<string, boolean>; weak?: string[] };
  activation?: { solved: boolean; errors: number; hinted: boolean; tutorExchanges: number };
  exposition: { index: number };
  verification: { records: ItemRecord[]; active?: ActiveItem; paused?: boolean };
  connections: { answered: Record<string, boolean> };
  reviews: ReviewSlot[];
  project?: ProjectSubmission;
}

export function createProgress(module: Module, sessionId: string, now: Date): ModuleProgress {
  const at = now.toISOString();
  return {
    version: 1,
    moduleId: module.id,
    sessionId,
    startedAt: at,
    updatedAt: at,
    stage: "diagnostico",
    completedStages: [],
    exposition: { index: 0 },
    verification: { records: [] },
    connections: { answered: {} },
    reviews: [],
  };
}

export function nextStage(stage: Stage): Stage | "completado" {
  const idx = STAGES.indexOf(stage);
  return STAGES[idx + 1] ?? "completado";
}

/** Marca una etapa como terminada y avanza a la siguiente. No modifica el original. */
export function completeStage(progress: ModuleProgress, stage: Stage, now: Date): ModuleProgress {
  const completedStages = progress.completedStages.includes(stage)
    ? progress.completedStages
    : [...progress.completedStages, stage];
  const next = nextStage(stage);
  return {
    ...progress,
    completedStages,
    stage: progress.stage === stage ? next : progress.stage,
    updatedAt: now.toISOString(),
  };
}

/** Porcentaje del módulo completado (0–100), por etapas terminadas. */
export function progressPercent(progress: ModuleProgress): number {
  return Math.round((progress.completedStages.length / STAGES.length) * 100);
}

/** ¿Puede entrar a esta etapa? Solo a las terminadas o a la actual. */
export function canEnterStage(progress: ModuleProgress, stage: Stage): boolean {
  return progress.completedStages.includes(stage) || progress.stage === stage;
}
