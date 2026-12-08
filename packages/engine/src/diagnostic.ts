import type { ExpositionStep, Module, Reinforcement } from "@repo/content";

export interface DiagnosticResult {
  /** Prerrequisitos con todas sus preguntas correctas. */
  strong: string[];
  /** Prerrequisitos con al menos una pregunta incorrecta. */
  weak: string[];
  /** Refuerzos que se mostrarán durante la exposición. */
  reinforcements: Reinforcement[];
}

/**
 * Evalúa el diagnóstico. `answers` indica, por id de pregunta, si fue correcta.
 * Una pregunta sin responder cuenta como incorrecta (mejor reforzar de más que de menos).
 */
export function evaluateDiagnostic(module: Module, answers: Record<string, boolean>): DiagnosticResult {
  const strong: string[] = [];
  const weak: string[] = [];
  for (const p of module.prerequisites) {
    const questions = module.diagnostic.items.filter((i) => i.skill === p.id);
    const ok = questions.length > 0 && questions.every((q) => answers[q.id] === true);
    (ok ? strong : weak).push(p.id);
  }
  const reinforcements = module.reinforcements.filter((r) => weak.includes(r.prerequisite));
  return { strong, weak, reinforcements };
}

export type ExpositionEntry =
  | { kind: "reinforcement"; id: string; reinforcement: Reinforcement }
  | { kind: "step"; id: string; step: ExpositionStep };

/** Secuencia de la exposición con los refuerzos insertados antes del paso que los necesita. */
export function buildExpositionSequence(module: Module, reinforcements: Reinforcement[]): ExpositionEntry[] {
  const out: ExpositionEntry[] = [];
  for (const step of module.exposition) {
    for (const r of reinforcements.filter((x) => x.beforeStep === step.id)) {
      out.push({ kind: "reinforcement", id: `refuerzo-${r.prerequisite}`, reinforcement: r });
    }
    out.push({ kind: "step", id: step.id, step });
  }
  return out;
}
