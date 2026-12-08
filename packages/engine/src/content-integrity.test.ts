/**
 * Verifica el contenido con el motor: cada expresión se puede leer, las respuestas incorrectas
 * conocidas no son equivalentes a la correcta, los interactivos tienen solución, etc.
 */
import { modules, type Item } from "@repo/content";
import { describe, expect, it } from "vitest";
import { compareExpressions, evaluateExpression, parseExpression } from "./expression";
import { gradeItem } from "./grading";

describe.each(Object.values(modules))("contenido de $id", (m) => {
  const items: Item[] = [
    ...m.diagnostic.items,
    m.activation.challenge,
    ...m.verification.items,
    ...m.connections.map((c) => c.check),
  ];

  it("expresiones: la respuesta se lee y ninguna incorrecta conocida es equivalente", () => {
    for (const item of items) {
      if (item.type !== "expression" && item.type !== "translate") continue;
      const parsed = parseExpression(item.answer);
      expect(parsed.ok, item.id).toBe(true);
      if (parsed.ok) {
        for (const v of parsed.variables) expect(item.variables, item.id).toContain(v);
      }
      for (const w of item.wrongAnswers) {
        expect(compareExpressions(w.expression, item.answer, item.variables).status, `${item.id}: ${w.expression}`).toBe(
          "not-equivalent",
        );
      }
      expect(gradeItem(item, { kind: "expression", text: item.answer }).result).toBe("correct");
    }
  });

  it("cada ejercicio se califica como correcto con su propia respuesta", () => {
    for (const item of items) {
      if (item.type === "multiple-choice") {
        const ok = item.options.find((o) => o.correct)!;
        expect(gradeItem(item, { kind: "choice", optionId: ok.id }).result, item.id).toBe("correct");
      } else if (item.type === "numeric") {
        expect(gradeItem(item, { kind: "number", value: item.answer }).result, item.id).toBe("correct");
      }
    }
  });

  it("las respuestas incorrectas conocidas devuelven su feedback específico", () => {
    for (const item of items) {
      if (item.type === "numeric") {
        for (const w of item.wrongAnswers) {
          const g = gradeItem(item, { kind: "number", value: w.value });
          expect(g.result, item.id).toBe("incorrect");
          expect(g.feedback, item.id).toBe(w.feedback);
        }
      }
    }
  });

  it("la revelación de la activación se lee (como ecuación)", () => {
    const [left, right] = m.activation.reveal.expression.split("=");
    expect(parseExpression(left!).ok).toBe(true);
    expect(parseExpression(right!).ok).toBe(true);
    const v = m.activation.challenge.answer;
    const letters = parseExpression(left!);
    if (letters.ok) {
      const name = letters.variables[0]!;
      expect(evaluateExpression(left!, { [name]: v })).toBeCloseTo(evaluateExpression(right!, {})!);
    }
  });

  it("interactivos: la máquina, el traductor y el deslizador tienen solución", () => {
    for (const step of m.exposition) {
      if (step.kind === "machine") {
        expect(parseExpression(step.rule).ok, step.id).toBe(true);
        for (const w of step.wrongAnswers) {
          expect(compareExpressions(w.expression, step.rule, [step.variable]).status).toBe("not-equivalent");
        }
      }
      if (step.kind === "translator") {
        for (const task of step.tasks) {
          expect(parseExpression(task.answer).ok, task.id).toBe(true);
          // La respuesta se puede armar con las fichas disponibles.
          let rest = task.answer;
          const tiles = [...task.tiles].sort((a, b) => b.length - a.length);
          let guard = 0;
          while (rest.length > 0 && guard++ < 50) {
            const t = tiles.find((x) => rest.startsWith(x));
            expect(t, `${task.id}: falta ficha para «${rest}»`).toBeDefined();
            rest = rest.slice(t!.length);
          }
        }
      }
      if (step.kind === "slider") {
        let found = false;
        for (let v = step.min; v <= step.max; v++) {
          if (evaluateExpression(step.expression, { [step.variable]: v }) === step.challenge.targetValue) found = true;
        }
        expect(found, step.id).toBe(true);
      }
    }
  });

  it("proyecto: los ejemplos se leen y usan su letra", () => {
    for (const s of m.project.situations) {
      const p = parseExpression(s.example.expression);
      expect(p.ok, s.id).toBe(true);
      if (p.ok) expect(p.variables).toEqual([s.example.variable]);
    }
  });
});
