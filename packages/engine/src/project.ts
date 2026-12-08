import type { Module } from "@repo/content";
import { evaluateExpression, parseExpression } from "./expression";

export interface ProjectDraft {
  situationId: string;
  variable: string;
  meaning: string;
  expression: string;
  values: { input: number | null; output: number | null }[];
}

export interface ValueCheck {
  input: number | null;
  output: number | null;
  expected: number | null;
  ok: boolean;
}

export interface ProjectCheck {
  variable: { ok: boolean; message: string };
  expression: { ok: boolean; message: string };
  values: ValueCheck[];
  valuesOk: boolean;
  /** Todos los criterios automáticos se cumplen. */
  ready: boolean;
}

/** Margen para redondeos (por ejemplo, dinero con decimales). */
const VALUE_TOLERANCE = 0.01;

/** Verifica los criterios automáticos de la rúbrica del proyecto. */
export function checkProject(module: Module, draft: ProjectDraft): ProjectCheck {
  const letter = draft.variable.trim().toLowerCase();
  const variable =
    !/^[a-z]$/.test(letter)
      ? { ok: false, message: "Elige una sola letra para tu variable." }
      : draft.meaning.trim().length < 3
        ? { ok: false, message: `Escribe qué representa la letra ${letter}.` }
        : { ok: true, message: `${letter} = ${draft.meaning.trim()}` };

  let expression: ProjectCheck["expression"];
  const parsed = parseExpression(draft.expression);
  if (!parsed.ok) expression = { ok: false, message: parsed.error };
  else if (variable.ok && !parsed.variables.includes(letter))
    expression = { ok: false, message: `Tu fórmula tiene que usar la letra ${letter}.` };
  else if (parsed.variables.some((v) => v !== letter))
    expression = { ok: false, message: `Usa solo la letra ${letter} en la fórmula.` };
  else expression = { ok: true, message: "" };

  const values: ValueCheck[] = draft.values.map((v) => {
    const expected =
      expression.ok && v.input !== null ? evaluateExpression(draft.expression, { [letter]: v.input }) : null;
    const ok = expected !== null && v.output !== null && Math.abs(expected - v.output) <= VALUE_TOLERANCE;
    return { input: v.input, output: v.output, expected, ok };
  });
  const inputs = values.map((v) => v.input).filter((x): x is number => x !== null);
  const distinct = new Set(inputs).size === inputs.length;
  const valuesOk =
    values.length >= module.project.valuesToEvaluate && distinct && values.every((v) => v.ok);

  return { variable, expression, values, valuesOk, ready: variable.ok && expression.ok && valuesOk };
}
