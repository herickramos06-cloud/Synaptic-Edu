import type { Item, Module } from "@repo/content";
import type { ItemRecord } from "./mastery";

/**
 * Repaso espaciado.
 *
 * Versión 1 (MVP): intervalos fijos desde que se termina el módulo (1, 3, 7 y 14 días).
 * La interfaz `ReviewScheduler` permite cambiarla después por SM-2 o un modelo con datos reales
 * sin tocar las pantallas.
 */

export interface ReviewSlot {
  /** 0, 1, 2… en orden. */
  index: number;
  dueAt: string;
  doneAt?: string;
  /** Ejercicios elegidos al abrir el repaso. */
  itemIds?: string[];
  correct?: number;
}

export interface ReviewScheduler {
  schedule(completedAt: Date): ReviewSlot[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

export class FixedIntervalScheduler implements ReviewScheduler {
  constructor(private readonly intervalsDays: number[]) {}

  schedule(completedAt: Date): ReviewSlot[] {
    return this.intervalsDays.map((days, index) => ({
      index,
      dueAt: new Date(completedAt.getTime() + days * DAY_MS).toISOString(),
    }));
  }
}

export function schedulerFor(module: Module): ReviewScheduler {
  return new FixedIntervalScheduler(module.spacing.intervalsDays);
}

/** Repasos vencidos y no hechos, el más antiguo primero. */
export function dueReviews(slots: ReviewSlot[], now: Date): ReviewSlot[] {
  return slots.filter((s) => !s.doneAt && new Date(s.dueAt).getTime() <= now.getTime());
}

/** Próximo repaso pendiente (vencido o no). */
export function nextReview(slots: ReviewSlot[]): ReviewSlot | undefined {
  return slots.filter((s) => !s.doneAt).sort((a, b) => a.dueAt.localeCompare(b.dueAt))[0];
}

/**
 * Elige los ejercicios de un repaso. Prioridad:
 *  1. Ejercicios que el estudiante no resolvió o resolvió con ayuda.
 *  2. Ejercicios de conceptos con errores típicos detectados.
 *  3. Ejercicios que todavía no vio.
 *  4. El resto.
 * Reparte entre conceptos y evita repetir los del repaso anterior.
 */
export function pickReviewItems(
  module: Module,
  records: ItemRecord[],
  count: number,
  avoid: string[] = [],
): Item[] {
  const bank = module.verification.items.filter((i) => !avoid.includes(i.id));
  const byId = new Map(records.map((r) => [r.itemId, r]));
  const conceptsWithErrors = new Set(records.filter((r) => r.errors > 0).map((r) => r.skill));

  const score = (item: Item): number => {
    const r = byId.get(item.id);
    if (r && r.outcome !== "correct") return 0;
    if (conceptsWithErrors.has(item.skill)) return 1;
    if (!r) return 2;
    return 3;
  };
  const ordered = [...bank].sort((a, b) => score(a) - score(b));

  const picked: Item[] = [];
  const usedConcepts = new Set<string>();
  // Primera pasada: un ejercicio por concepto.
  for (const item of ordered) {
    if (picked.length >= count) break;
    if (usedConcepts.has(item.skill)) continue;
    picked.push(item);
    usedConcepts.add(item.skill);
  }
  // Segunda pasada: completar.
  for (const item of ordered) {
    if (picked.length >= count) break;
    if (!picked.includes(item)) picked.push(item);
  }
  return picked;
}
