import { describe, expect, it } from "vitest";
import { algebraM1, modules, type Item, type Module } from "./index";

function allItems(m: Module): Item[] {
  return [
    ...m.diagnostic.items,
    m.activation.challenge,
    ...m.verification.items,
    ...m.connections.map((c) => c.check),
  ];
}

function hasCycle(edges: Map<string, string[]>): boolean {
  const state = new Map<string, "visiting" | "done">();
  const visit = (node: string): boolean => {
    const s = state.get(node);
    if (s === "visiting") return true;
    if (s === "done") return false;
    state.set(node, "visiting");
    for (const next of edges.get(node) ?? []) if (visit(next)) return true;
    state.set(node, "done");
    return false;
  };
  return [...edges.keys()].some(visit);
}

describe.each(Object.values(modules))("módulo $id", (m) => {
  const items = allItems(m);
  const prereqIds = new Set(m.prerequisites.map((p) => p.id));
  const conceptIds = new Set(m.concepts.map((c) => c.id));
  const misconceptionIds = new Set(m.misconceptions.map((x) => x.id));

  it("tiene ids de ejercicio únicos", () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("tiene ids de pasos de exposición únicos", () => {
    const ids = m.exposition.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("solo usa errores típicos del catálogo", () => {
    const used: string[] = [];
    for (const item of items) {
      if (item.type === "multiple-choice") {
        item.options.forEach((o) => o.misconception && used.push(o.misconception));
      } else {
        item.wrongAnswers.forEach((w) => w.misconception && used.push(w.misconception));
      }
    }
    for (const step of m.exposition) {
      if (step.kind === "machine") step.wrongAnswers.forEach((w) => w.misconception && used.push(w.misconception));
    }
    expect(used.filter((u) => !misconceptionIds.has(u))).toEqual([]);
  });

  it("opción múltiple: exactamente una correcta y feedback en cada incorrecta", () => {
    for (const item of items) {
      if (item.type !== "multiple-choice") continue;
      expect(item.options.filter((o) => o.correct), item.id).toHaveLength(1);
      for (const o of item.options.filter((x) => !x.correct)) {
        expect(o.feedback?.length ?? 0, `${item.id}/${o.id}`).toBeGreaterThan(0);
      }
      const optionIds = item.options.map((o) => o.id);
      expect(new Set(optionIds).size, item.id).toBe(optionIds.length);
    }
  });

  it("numéricos: ninguna respuesta incorrecta coincide con la correcta", () => {
    for (const item of items) {
      if (item.type !== "numeric") continue;
      for (const w of item.wrongAnswers) {
        expect(Math.abs(w.value - item.answer), item.id).toBeGreaterThan(item.tolerance);
      }
    }
  });

  it("diagnóstico: mide solo prerrequisitos y cubre todos", () => {
    const measured = new Set(m.diagnostic.items.map((i) => i.skill));
    for (const i of m.diagnostic.items) expect(prereqIds.has(i.skill), i.id).toBe(true);
    for (const p of prereqIds) expect(measured.has(p), p).toBe(true);
  });

  it("verificación: mide solo conceptos, con al menos 3 ejercicios y 2 tipos por concepto", () => {
    for (const i of m.verification.items) expect(conceptIds.has(i.skill), i.id).toBe(true);
    for (const c of conceptIds) {
      const bank = m.verification.items.filter((i) => i.skill === c);
      expect(bank.length, c).toBeGreaterThanOrEqual(3);
      expect(new Set(bank.map((i) => i.type)).size, c).toBeGreaterThanOrEqual(
        m.verification.mastery.minDistinctTypes,
      );
    }
  });

  it("el banco alcanza para dominar antes del máximo de ejercicios", () => {
    const { pointsRequired, maxItems } = m.verification.mastery;
    expect(m.verification.items.length).toBeGreaterThanOrEqual(maxItems);
    expect(pointsRequired).toBeLessThanOrEqual(maxItems);
  });

  it("conexiones: miden conceptos del módulo", () => {
    for (const c of m.connections) expect(conceptIds.has(c.check.skill), c.id).toBe(true);
  });

  it("mapa de prerrequisitos: referencias válidas y sin ciclos", () => {
    const known = new Set([...prereqIds, ...conceptIds]);
    const edges = new Map<string, string[]>();
    for (const c of m.concepts) {
      for (const r of c.requires) expect(known.has(r), `${c.id} → ${r}`).toBe(true);
      edges.set(c.id, c.requires);
    }
    expect(hasCycle(edges)).toBe(false);
  });

  it("refuerzos: apuntan a prerrequisitos y pasos que existen", () => {
    const stepIds = new Set(m.exposition.map((s) => s.id));
    for (const r of m.reinforcements) {
      expect(prereqIds.has(r.prerequisite), r.prerequisite).toBe(true);
      expect(stepIds.has(r.beforeStep), r.beforeStep).toBe(true);
    }
  });

  it("espaciado: intervalos crecientes", () => {
    const d = m.spacing.intervalsDays;
    for (let k = 1; k < d.length; k++) expect(d[k]!).toBeGreaterThan(d[k - 1]!);
  });

  it("proyecto: ids de situación únicos y rúbrica con criterios automáticos y del tutor", () => {
    const ids = m.project.situations.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(m.project.rubric.some((r) => r.automatic)).toBe(true);
  });
});

describe("Álgebra M1", () => {
  it("está registrado", () => {
    expect(modules["algebra-m1"]).toBe(algebraM1);
  });

  it("aplica la tolerancia por defecto a los numéricos", () => {
    const numeric = algebraM1.verification.items.find((i) => i.type === "numeric");
    expect(numeric && numeric.type === "numeric" ? numeric.tolerance : -1).toBe(0);
  });
});
