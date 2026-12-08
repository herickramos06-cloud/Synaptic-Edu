import type { Item } from "@repo/content";
import { compareExpressions } from "./expression";

export type Response =
  | { kind: "choice"; optionId: string }
  | { kind: "number"; value: number }
  | { kind: "expression"; text: string };

export type Grade =
  /** Respuesta correcta. */
  | { result: "correct"; feedback: string }
  /** Respuesta incorrecta. `misconception` si coincide con un error típico conocido. */
  | { result: "incorrect"; feedback: string; misconception?: string }
  /** No se pudo interpretar (no cuenta como intento). */
  | { result: "invalid"; feedback: string };

/**
 * Interpreta un número escrito por el estudiante: acepta coma o punto decimal, signo menos
 * tipográfico y espacios. Devuelve null si no es un número.
 */
export function parseNumberInput(text: string): number | null {
  const cleaned = text.trim().replace(/[−–]/g, "-").replace(/\s+/g, "").replace(",", ".");
  if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

export function gradeItem(item: Item, response: Response): Grade {
  switch (item.type) {
    case "multiple-choice": {
      if (response.kind !== "choice") return { result: "invalid", feedback: "Elige una opción." };
      const option = item.options.find((o) => o.id === response.optionId);
      if (!option) return { result: "invalid", feedback: "Elige una opción." };
      if (option.correct) return { result: "correct", feedback: item.explanation };
      return {
        result: "incorrect",
        feedback: option.feedback ?? "Esa no es. Lee de nuevo el enunciado.",
        ...(option.misconception ? { misconception: option.misconception } : {}),
      };
    }
    case "numeric": {
      if (response.kind !== "number" || !Number.isFinite(response.value)) {
        return { result: "invalid", feedback: "Escribe un número." };
      }
      if (Math.abs(response.value - item.answer) <= item.tolerance + 1e-9) {
        return { result: "correct", feedback: item.explanation };
      }
      const known = item.wrongAnswers.find((w) => Math.abs(w.value - response.value) < 1e-9);
      if (known) {
        return {
          result: "incorrect",
          feedback: known.feedback,
          ...(known.misconception ? { misconception: known.misconception } : {}),
        };
      }
      return { result: "incorrect", feedback: item.fallbackFeedback };
    }
    case "expression":
    case "translate": {
      if (response.kind !== "expression") return { result: "invalid", feedback: "Escribe una expresión." };
      const cmp = compareExpressions(response.text, item.answer, item.variables);
      if (cmp.status === "invalid") return { result: "invalid", feedback: cmp.message };
      if (cmp.status === "equivalent") return { result: "correct", feedback: item.explanation };
      for (const w of item.wrongAnswers) {
        const k = compareExpressions(response.text, w.expression, item.variables);
        if (k.status === "equivalent") {
          return {
            result: "incorrect",
            feedback: w.feedback,
            ...(w.misconception ? { misconception: w.misconception } : {}),
          };
        }
      }
      return { result: "incorrect", feedback: item.fallbackFeedback };
    }
  }
}
