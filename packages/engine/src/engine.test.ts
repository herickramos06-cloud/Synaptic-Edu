import { algebraM1 as m1, type Item } from "@repo/content";
import { describe, expect, it } from "vitest";
import { buildExpositionSequence, evaluateDiagnostic } from "./diagnostic";
import { summarizeSession, type LearningEvent } from "./events";
import { gradeItem, parseNumberInput } from "./grading";
import {
  consecutiveErrors,
  masteryStatus,
  nextVerificationItem,
  outcomeOf,
  shouldOfferTutor,
  type ItemOutcome,
  type ItemRecord,
} from "./mastery";
import { checkProject } from "./project";
import { completeStage, createProgress, progressPercent } from "./progress";
import { dueReviews, FixedIntervalScheduler, nextReview, pickReviewItems } from "./spacing";

const item = (id: string): Item => {
  const found = m1.verification.items.find((i) => i.id === id);
  if (!found) throw new Error(id);
  return found;
};

const rec = (id: string, outcome: ItemOutcome, errors = 0, hinted = false): ItemRecord => {
  const i = item(id);
  return { itemId: i.id, skill: i.skill, type: i.type, outcome, errors, hinted, misconceptions: [] };
};

describe("parseNumberInput", () => {
  it.each([
    ["25", 25],
    [" 25 ", 25],
    ["2,5", 2.5],
    ["−3", -3],
    ["-0.5", -0.5],
    ["abc", null],
    ["", null],
    ["2n", null],
  ])("«%s» → %s", (text, value) => {
    expect(parseNumberInput(text)).toBe(value);
  });
});

describe("gradeItem", () => {
  it("detecta el error típico en numéricos", () => {
    const g = gradeItem(item("v-2x"), { kind: "number", value: 25 });
    expect(g).toMatchObject({ result: "incorrect", misconception: "yuxtaposicion" });
  });

  it("usa el feedback genérico si el error no es conocido", () => {
    const g = gradeItem(item("v-2x"), { kind: "number", value: 99 });
    expect(g).toEqual({ result: "incorrect", feedback: "Revisa: 2x significa 2 · x. Reemplaza la x por 5." });
  });

  it("acepta expresiones equivalentes en traducción", () => {
    expect(gradeItem(item("t-doble"), { kind: "expression", text: "3 + 2n" }).result).toBe("correct");
    expect(gradeItem(item("t-doble"), { kind: "expression", text: "n+n+3" }).result).toBe("correct");
  });

  it("detecta el error típico en expresiones aunque esté escrito distinto", () => {
    const g = gradeItem(item("t-menos"), { kind: "expression", text: "-n + 5" });
    expect(g).toMatchObject({ result: "incorrect", misconception: "orden-literal" });
  });

  it("una expresión ilegible no cuenta como intento", () => {
    expect(gradeItem(item("t-doble"), { kind: "expression", text: "2n+" }).result).toBe("invalid");
  });

  it("una letra equivocada no cuenta como intento", () => {
    const g = gradeItem(item("t-plan"), { kind: "expression", text: "10+2n" });
    expect(g).toEqual({ result: "invalid", feedback: "Usa la letra g (escribiste n)." });
  });

  it("opción múltiple con error típico", () => {
    const g = gradeItem(item("v-mangos"), { kind: "choice", optionId: "b" });
    expect(g).toMatchObject({ result: "incorrect", misconception: "letra-objeto" });
  });
});

describe("control de dominio", () => {
  it("resultado de un ejercicio", () => {
    expect(outcomeOf(true, 0, false)).toBe("correct");
    expect(outcomeOf(true, 0, true)).toBe("helped");
    expect(outcomeOf(true, 1, false)).toBe("helped");
    expect(outcomeOf(false, 2, true)).toBe("missed");
  });

  it("domina con 3 puntos, 2 tipos y un acierto por concepto", () => {
    const records = [rec("v-mangos", "correct"), rec("t-doble", "correct"), rec("e-2n3", "correct")];
    const s = masteryStatus(m1, records);
    expect(s.points).toBe(3);
    expect(s.achieved).toBe(true);
  });

  it("la pista vale medio punto y no cuenta como error", () => {
    const records = [
      rec("v-mangos", "helped", 0, true),
      rec("v-2x", "helped", 0, true),
      rec("t-doble", "correct"),
      rec("e-2n3", "correct"),
    ];
    const s = masteryStatus(m1, records);
    expect(s.points).toBe(3);
    expect(s.achieved).toBe(true);
  });

  it("no domina si falta un concepto aunque tenga los puntos", () => {
    const records = [rec("v-mangos", "correct"), rec("v-2x", "correct"), rec("t-doble", "correct")];
    const s = masteryStatus(m1, records);
    expect(s.achieved).toBe(false);
    expect(s.missing).toContain("un acierto en «Evaluar»");
  });

  it("no domina con un solo tipo de ejercicio", () => {
    const records = [rec("v-2x", "correct"), rec("v-4k", "correct"), rec("e-2n3", "correct"), rec("e-4a", "correct")];
    const s = masteryStatus(m1, records);
    expect(s.missing).toContain("aciertos en otro tipo de ejercicio");
  });

  it("pausa sin bloquear al llegar al máximo de ejercicios", () => {
    const ids = m1.verification.items.slice(0, 10).map((i) => i.id);
    const s = masteryStatus(m1, ids.map((id) => rec(id, "missed", 2)));
    expect(s.shouldPause).toBe(true);
    expect(nextVerificationItem(m1, ids.map((id) => rec(id, "missed", 2)))).toBeNull();
  });

  it("elige ejercicios recorriendo los conceptos", () => {
    const first = nextVerificationItem(m1, []);
    expect(first?.skill).toBe("variable");
    const second = nextVerificationItem(m1, [rec(first!.id, "correct")]);
    expect(second?.skill).toBe("traducir");
    const third = nextVerificationItem(m1, [rec(first!.id, "correct"), rec(second!.id, "correct")]);
    expect(third?.skill).toBe("evaluar");
  });

  it("después de un error, insiste en el mismo concepto con otro tipo de ejercicio", () => {
    const first = nextVerificationItem(m1, [])!;
    const next = nextVerificationItem(m1, [rec(first.id, "missed", 2)]);
    expect(next?.skill).toBe("variable");
    expect(next?.id).not.toBe(first.id);
  });

  it("termina el recorrido completo en a lo sumo maxItems ejercicios si acierta", () => {
    const records: ItemRecord[] = [];
    for (let k = 0; k < 20; k++) {
      const next = nextVerificationItem(m1, records);
      if (!next) break;
      records.push(rec(next.id, "correct"));
    }
    expect(masteryStatus(m1, records).achieved).toBe(true);
    expect(records.length).toBeLessThanOrEqual(m1.verification.mastery.maxItems);
  });

  it("el tutor interviene con 2 errores seguidos, incluso entre ejercicios", () => {
    expect(shouldOfferTutor(m1, [], 1)).toBe(false);
    expect(shouldOfferTutor(m1, [], 2)).toBe(true);
    expect(consecutiveErrors([rec("v-2x", "missed", 2)], 1)).toBe(3);
    expect(consecutiveErrors([rec("v-2x", "helped", 1)], 1)).toBe(1);
    expect(shouldOfferTutor(m1, [rec("v-2x", "missed", 2)], 1)).toBe(true);
  });
});

describe("repaso espaciado", () => {
  const start = new Date("2026-12-08T10:00:00.000Z");
  const slots = new FixedIntervalScheduler(m1.spacing.intervalsDays).schedule(start);

  it("programa repasos a 1, 3, 7 y 14 días", () => {
    expect(slots.map((s) => s.dueAt)).toEqual([
      "2026-12-09T10:00:00.000Z",
      "2026-12-11T10:00:00.000Z",
      "2026-12-15T10:00:00.000Z",
      "2026-12-22T10:00:00.000Z",
    ]);
  });

  it("muestra solo los vencidos y no hechos", () => {
    expect(dueReviews(slots, new Date("2026-12-08T12:00:00.000Z"))).toHaveLength(0);
    expect(dueReviews(slots, new Date("2026-12-12T00:00:00.000Z")).map((s) => s.index)).toEqual([0, 1]);
    const done = slots.map((s) => (s.index === 0 ? { ...s, doneAt: "2026-12-09T11:00:00.000Z" } : s));
    expect(dueReviews(done, new Date("2026-12-12T00:00:00.000Z")).map((s) => s.index)).toEqual([1]);
    expect(nextReview(done)?.index).toBe(1);
  });

  it("prioriza lo que costó y reparte entre conceptos", () => {
    const records = [
      rec("v-mangos", "correct"),
      rec("t-doble", "missed", 2),
      rec("e-2n3", "helped", 1),
    ];
    const picked = pickReviewItems(m1, records, 3);
    expect(picked).toHaveLength(3);
    expect(picked.map((i) => i.id)).toContain("t-doble");
    expect(picked.map((i) => i.id)).toContain("e-2n3");
    expect(new Set(picked.map((i) => i.skill)).size).toBe(3);
  });

  it("evita repetir los ejercicios del repaso anterior", () => {
    const first = pickReviewItems(m1, [], 3).map((i) => i.id);
    const second = pickReviewItems(m1, [], 3, first).map((i) => i.id);
    expect(second.filter((id) => first.includes(id))).toEqual([]);
  });
});

describe("diagnóstico", () => {
  it("marca como flojo un prerrequisito con alguna respuesta incorrecta", () => {
    const answers = Object.fromEntries(m1.diagnostic.items.map((i) => [i.id, true]));
    answers["d-orden-2"] = false;
    const r = evaluateDiagnostic(m1, answers);
    expect(r.weak).toEqual(["orden-operaciones"]);
    expect(r.reinforcements.map((x) => x.prerequisite)).toEqual(["orden-operaciones"]);
  });

  it("inserta los refuerzos antes del paso que los necesita", () => {
    const r = evaluateDiagnostic(m1, {});
    const seq = buildExpositionSequence(m1, r.reinforcements);
    const ids = seq.map((e) => e.id);
    expect(ids.indexOf("refuerzo-patrones")).toBeLessThan(ids.indexOf("maquina"));
    expect(ids.indexOf("refuerzo-orden-operaciones")).toBeLessThan(ids.indexOf("concepto-evaluar"));
    expect(ids.indexOf("refuerzo-orden-operaciones")).toBeGreaterThan(ids.indexOf("deslizador"));
  });

  it("sin refuerzos, la secuencia es la exposición tal cual", () => {
    expect(buildExpositionSequence(m1, []).map((e) => e.id)).toEqual(m1.exposition.map((s) => s.id));
  });
});

describe("progreso", () => {
  it("avanza etapa por etapa", () => {
    let p = createProgress(m1, "s1", new Date("2026-12-08T10:00:00Z"));
    expect(p.stage).toBe("diagnostico");
    p = completeStage(p, "diagnostico", new Date("2026-12-08T10:03:00Z"));
    expect(p.stage).toBe("activacion");
    expect(progressPercent(p)).toBe(14);
    p = completeStage(p, "diagnostico", new Date("2026-12-08T10:04:00Z"));
    expect(p.completedStages).toEqual(["diagnostico"]);
  });
});

describe("resumen de sesión", () => {
  const ev = (at: string, type: LearningEvent["type"], stage: LearningEvent["stage"], data?: LearningEvent["data"]) =>
    ({ id: at, sessionId: "s1", moduleId: "algebra-m1", at, type, stage, data }) as LearningEvent;

  it("suma tiempo activo, respuestas, pistas, errores y atascos", () => {
    const events = [
      ev("2026-12-08T10:00:00.000Z", "stage-enter", "verificacion"),
      ev("2026-12-08T10:00:30.000Z", "hint", "verificacion", { itemId: "v-2x" }),
      ev("2026-12-08T10:01:00.000Z", "answer", "verificacion", { itemId: "v-2x", result: "incorrect" }),
      ev("2026-12-08T10:01:00.000Z", "misconception", "verificacion", { misconception: "yuxtaposicion" }),
      ev("2026-12-08T10:04:30.000Z", "answer", "verificacion", { itemId: "v-2x", result: "correct" }),
      ev("2026-12-08T10:30:00.000Z", "connection-understood", "conexion", { connectionId: "fisica" }),
    ];
    const s = summarizeSession(events);
    expect(s.answers).toBe(2);
    expect(s.correct).toBe(1);
    expect(s.hints).toBe(1);
    expect(s.misconceptions).toEqual([{ id: "yuxtaposicion", count: 1 }]);
    expect(s.connectionsUnderstood).toEqual(["fisica"]);
    expect(s.stuckMoments).toHaveLength(1);
    expect(s.stuckMoments[0]?.context).toBe("v-2x");
    // 4,5 min en verificación + 5 min tope del hueco largo.
    expect(s.stages.find((x) => x.stage === "verificacion")?.activeMs).toBe(4.5 * 60_000 + 5 * 60_000);
  });
});

describe("proyecto", () => {
  it("acepta un proyecto correcto", () => {
    const c = checkProject(m1, {
      situationId: "celular",
      variable: "g",
      meaning: "gigas extra",
      expression: "10+2g",
      values: [
        { input: 0, output: 10 },
        { input: 1, output: 12 },
        { input: 5, output: 20 },
      ],
    });
    expect(c.ready).toBe(true);
  });

  it("señala cálculos incorrectos y fórmulas sin la letra", () => {
    const wrong = checkProject(m1, {
      situationId: "celular",
      variable: "g",
      meaning: "gigas extra",
      expression: "10+2g",
      values: [
        { input: 0, output: 10 },
        { input: 1, output: 13 },
        { input: 5, output: 20 },
      ],
    });
    expect(wrong.valuesOk).toBe(false);
    expect(wrong.values[1]).toMatchObject({ ok: false, expected: 12 });

    const noLetter = checkProject(m1, {
      situationId: "celular",
      variable: "g",
      meaning: "gigas extra",
      expression: "10+2n",
      values: [],
    });
    expect(noLetter.expression).toEqual({ ok: false, message: "Tu fórmula tiene que usar la letra g." });
  });

  it("exige valores distintos", () => {
    const c = checkProject(m1, {
      situationId: "ahorro",
      variable: "s",
      meaning: "semanas",
      expression: "5s",
      values: [
        { input: 1, output: 5 },
        { input: 1, output: 5 },
        { input: 2, output: 10 },
      ],
    });
    expect(c.valuesOk).toBe(false);
  });
});
