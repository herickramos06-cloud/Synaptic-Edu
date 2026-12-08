import type { Item, ItemType, MasteryRules, Module } from "@repo/content";

/**
 * Control de dominio (etapa de verificación).
 *
 * Cada ejercicio termina con un resultado:
 *  - "correct":   acierto al primer intento sin pista → 1 punto
 *  - "helped":    acierto con pista o en el segundo intento → rules.hintedCredit (0,5)
 *  - "missed":    no lo logró en los intentos permitidos → 0 puntos
 * Pedir pista nunca cuenta como error.
 */

/** Intentos por ejercicio. Al segundo error seguido interviene el tutor; el tercero es el último. */
export const MAX_TRIES_PER_ITEM = 3;

export type ItemOutcome = "correct" | "helped" | "missed";

export interface ItemRecord {
  itemId: string;
  skill: string;
  type: ItemType;
  outcome: ItemOutcome;
  /** Intentos incorrectos (los inválidos no cuentan). */
  errors: number;
  hinted: boolean;
  misconceptions: string[];
}

export interface MasteryStatus {
  points: number;
  pointsByConcept: Record<string, number>;
  creditedTypes: ItemType[];
  achieved: boolean;
  /** Lo que falta para dominar, en palabras (para la UI y el tutor). */
  missing: string[];
  itemsDone: number;
  /** Se alcanzó el máximo de ejercicios sin dominio: pausa amable. */
  shouldPause: boolean;
}

export function creditFor(outcome: ItemOutcome, rules: MasteryRules): number {
  if (outcome === "correct") return 1;
  if (outcome === "helped") return rules.hintedCredit;
  return 0;
}

/** Resultado de un ejercicio según intentos y pista. */
export function outcomeOf(solved: boolean, errors: number, hinted: boolean): ItemOutcome {
  if (!solved) return "missed";
  return errors === 0 && !hinted ? "correct" : "helped";
}

export function masteryStatus(module: Module, records: ItemRecord[]): MasteryStatus {
  const rules = module.verification.mastery;
  const pointsByConcept: Record<string, number> = {};
  for (const c of module.concepts) pointsByConcept[c.id] = 0;
  const credited = new Set<ItemType>();
  let points = 0;
  for (const r of records) {
    const credit = creditFor(r.outcome, rules);
    points += credit;
    pointsByConcept[r.skill] = (pointsByConcept[r.skill] ?? 0) + credit;
    if (credit > 0) credited.add(r.type);
  }

  const missing: string[] = [];
  if (points < rules.pointsRequired) missing.push(`${formatPoints(rules.pointsRequired - points)} punto(s) más`);
  if (credited.size < rules.minDistinctTypes) missing.push("aciertos en otro tipo de ejercicio");
  if (rules.requireEachConcept) {
    for (const c of module.concepts) {
      if ((pointsByConcept[c.id] ?? 0) < 1) missing.push(`un acierto en «${c.name}»`);
    }
  }
  const achieved = missing.length === 0;
  return {
    points,
    pointsByConcept,
    creditedTypes: [...credited],
    achieved,
    missing,
    itemsDone: records.length,
    shouldPause: !achieved && records.length >= rules.maxItems,
  };
}

function formatPoints(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");
}

/**
 * Elige el siguiente ejercicio:
 *  1. El concepto con menos puntos que todavía no llega a 1 (en el orden del módulo).
 *  2. Dentro de él, un tipo de ejercicio que todavía no dio puntos.
 *  3. Si el concepto se quedó sin ejercicios, cualquiera que quede.
 * Determinista: a igualdad, respeta el orden del banco.
 */
export function nextVerificationItem(module: Module, records: ItemRecord[]): Item | null {
  const status = masteryStatus(module, records);
  if (status.achieved || status.shouldPause) return null;
  const used = new Set(records.map((r) => r.itemId));
  const remaining = module.verification.items.filter((i) => !used.has(i.id));
  if (remaining.length === 0) return null;

  const credited = new Set(status.creditedTypes);
  const preferType = (pool: Item[]): Item | undefined =>
    pool.find((i) => !credited.has(i.type)) ?? pool[0];

  const needy = module.concepts
    .filter((c) => (status.pointsByConcept[c.id] ?? 0) < 1)
    .sort((a, b) => (status.pointsByConcept[a.id] ?? 0) - (status.pointsByConcept[b.id] ?? 0));

  for (const concept of needy) {
    const pool = remaining.filter((i) => i.skill === concept.id);
    const pick = preferType(pool);
    if (pick) return pick;
  }
  // Todos los conceptos tienen su punto: falta total o variedad de tipos.
  return preferType(remaining) ?? null;
}

/**
 * Errores seguidos: los del ejercicio actual más los de ejercicios anteriores no resueltos.
 * Cualquier acierto corta la racha. El tutor interviene al llegar a
 * `rules.tutorAfterConsecutiveErrors`.
 */
export function consecutiveErrors(records: ItemRecord[], currentErrors: number): number {
  let count = currentErrors;
  for (let k = records.length - 1; k >= 0; k--) {
    const r = records[k]!;
    if (r.outcome !== "missed") break;
    count += r.errors;
  }
  return count;
}

export function shouldOfferTutor(module: Module, records: ItemRecord[], currentErrors: number): boolean {
  return (
    currentErrors > 0 &&
    consecutiveErrors(records, currentErrors) >= module.verification.mastery.tutorAfterConsecutiveErrors
  );
}
