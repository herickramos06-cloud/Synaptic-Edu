import { describe, expect, it } from "vitest";
import {
  compareExpressions,
  evaluateExpression,
  formatExpression,
  parseExpression,
} from "./expression";

describe("parseExpression", () => {
  it.each([
    ["2n+3", { n: 4 }, 11],
    ["3(n+1)", { n: 2 }, 9],
    ["n/2-1", { n: 10 }, 4],
    ["2 · n + 3", { n: 1 }, 5],
    ["2×n", { n: 7 }, 14],
    ["10+2g", { g: 3 }, 16],
    ["n^2+1", { n: 3 }, 10],
    ["n²+1", { n: 3 }, 10],
    ["2n^2", { n: 3 }, 18],
    ["-n^2", { n: 3 }, -9],
    ["(n+1)(n-1)", { n: 4 }, 15],
    ["−3+8", {}, 5],
    ["2,5n", { n: 2 }, 5],
    ["3x+y", { x: 2, y: 5 }, 11],
    ["n2", { n: 3 }, 6],
    ["2 + 3 · 4", {}, 14],
    ["3 · (2 + 4)", {}, 18],
    ["12 ÷ 4", {}, 3],
  ])("%s con %o = %d", (src, vars, expected) => {
    expect(evaluateExpression(src, vars)).toBeCloseTo(expected);
  });

  it("reporta las letras usadas", () => {
    const r = parseExpression("3x + y - x");
    expect(r.ok && r.variables).toEqual(["x", "y"]);
  });

  it.each([
    ["", "Escribe una expresión."],
    ["2n+", "La expresión está incompleta."],
    ["2n+·3", "Hay dos operaciones seguidas o falta un número."],
    ["(n+1", "Falta cerrar un paréntesis."],
    ["n+1)", "Hay un paréntesis que cierra de más."],
    ["()", "Hay un paréntesis vacío."],
    ["2n=6", "Escribe solo la expresión, sin el signo =."],
    ["2n$", "No reconozco el símbolo «$»."],
  ])("explica el error de «%s»", (src, message) => {
    const r = parseExpression(src);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe(message);
  });
});

describe("compareExpressions", () => {
  it.each([
    ["2n+3", "2n+3"],
    ["3+2n", "2n+3"],
    ["n+n+3", "2n+3"],
    ["2·n + 3", "2n+3"],
    ["3n+3", "3(n+1)"],
    ["0.5n-1", "n/2-1"],
    ["2g+10", "10+2g"],
  ])("%s ≡ %s", (a, b) => {
    expect(compareExpressions(a, b, ["n", "g"]).status).toBe("equivalent");
  });

  it.each([
    ["5-n", "n-5"],
    ["3n+1", "3(n+1)"],
    ["n^2+3", "2n+3"],
    ["12g", "10+2g"],
  ])("%s ≢ %s", (a, b) => {
    expect(compareExpressions(a, b, ["n", "g"]).status).toBe("not-equivalent");
  });

  it("rechaza letras no permitidas con un mensaje claro", () => {
    const r = compareExpressions("2x+3", "2n+3", ["n"]);
    expect(r).toEqual({ status: "invalid", message: "Usa la letra n (escribiste x)." });
  });

  it("devuelve el error de lectura", () => {
    expect(compareExpressions("2n+", "2n+3", ["n"]).status).toBe("invalid");
  });

  it("no se confunde con divisiones por cero en algunos puntos", () => {
    expect(compareExpressions("1/n", "1/n", ["n"]).status).toBe("equivalent");
  });
});

describe("formatExpression", () => {
  it.each([
    ["2n+3", "2n + 3"],
    ["n-5", "n − 5"],
    ["3(n+1)", "3(n + 1)"],
    ["n^2+3", "n² + 3"],
    ["-3+8", "−3 + 8"],
    ["80-2v=30", "80 − 2v = 30"],
    ["a*b", "a · b"],
    ["n/2-1", "n / 2 − 1"],
    ["2,5n", "2,5n"],
  ])("%s → %s", (src, out) => {
    expect(formatExpression(src)).toBe(out);
  });
});
