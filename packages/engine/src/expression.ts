/**
 * Verificador de expresiones algebraicas.
 *
 * Entiende: números (con punto o coma decimal), letras sueltas como variables, + − · × * / ÷ ^ ²,
 * paréntesis y multiplicación implícita (2n, 3(n+1), (n+1)(n−1)).
 *
 * Dos expresiones son equivalentes si dan lo mismo en varios valores de prueba. Es la técnica
 * estándar de los sistemas de práctica en línea: robusta para polinomios y fracciones simples.
 */

export type Token =
  | { kind: "num"; value: number; text: string; pos: number }
  | { kind: "var"; name: string; pos: number }
  | { kind: "op"; op: "+" | "-" | "*" | "/" | "^" | "="; pos: number }
  | { kind: "lparen"; pos: number }
  | { kind: "rparen"; pos: number }
  | { kind: "square"; pos: number };

export type Node =
  | { type: "num"; value: number }
  | { type: "var"; name: string }
  | { type: "neg"; arg: Node }
  | { type: "bin"; op: "+" | "-" | "*" | "/" | "^"; left: Node; right: Node };

export type ParseResult =
  | { ok: true; ast: Node; variables: string[] }
  | { ok: false; error: string; pos: number };

const OP_ALIASES: Record<string, "+" | "-" | "*" | "/" | "^" | "="> = {
  "+": "+",
  "-": "-",
  "−": "-",
  "–": "-",
  "*": "*",
  "·": "*",
  "×": "*",
  "/": "/",
  "÷": "/",
  "^": "^",
  "=": "=",
};

export class ExpressionError extends Error {
  constructor(
    message: string,
    readonly pos: number,
  ) {
    super(message);
  }
}

export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i]!;
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(ch) || ((ch === "." || ch === ",") && /[0-9]/.test(src[i + 1] ?? ""))) {
      const start = i;
      let raw = "";
      let seenDecimal = false;
      while (i < src.length) {
        const c = src[i]!;
        if (/[0-9]/.test(c)) {
          raw += c;
          i++;
        } else if ((c === "." || c === ",") && !seenDecimal && /[0-9]/.test(src[i + 1] ?? "")) {
          raw += ".";
          seenDecimal = true;
          i++;
        } else break;
      }
      tokens.push({ kind: "num", value: Number(raw), text: src.slice(start, i), pos: start });
      continue;
    }
    if (/[a-zA-ZñÑ]/.test(ch)) {
      tokens.push({ kind: "var", name: ch.toLowerCase(), pos: i });
      i++;
      continue;
    }
    if (ch === "(" || ch === "[") {
      tokens.push({ kind: "lparen", pos: i });
      i++;
      continue;
    }
    if (ch === ")" || ch === "]") {
      tokens.push({ kind: "rparen", pos: i });
      i++;
      continue;
    }
    if (ch === "²") {
      tokens.push({ kind: "square", pos: i });
      i++;
      continue;
    }
    const op = OP_ALIASES[ch];
    if (op) {
      tokens.push({ kind: "op", op, pos: i });
      i++;
      continue;
    }
    throw new ExpressionError(`No reconozco el símbolo «${ch}».`, i);
  }
  return tokens;
}

class Parser {
  private i = 0;
  constructor(
    private readonly tokens: Token[],
    private readonly srcLength: number,
  ) {}

  parse(): Node {
    if (this.tokens.length === 0) throw new ExpressionError("Escribe una expresión.", 0);
    const node = this.expr();
    const t = this.peek();
    if (t) {
      if (t.kind === "rparen") throw new ExpressionError("Hay un paréntesis que cierra de más.", t.pos);
      if (t.kind === "op" && t.op === "=")
        throw new ExpressionError("Escribe solo la expresión, sin el signo =.", t.pos);
      throw new ExpressionError("Revisa la expresión: sobra algo al final.", t.pos);
    }
    return node;
  }

  private peek(): Token | undefined {
    return this.tokens[this.i];
  }

  private next(): Token | undefined {
    return this.tokens[this.i++];
  }

  private expr(): Node {
    let left = this.term();
    for (;;) {
      const t = this.peek();
      if (t?.kind === "op" && (t.op === "+" || t.op === "-")) {
        this.i++;
        const right = this.term();
        left = { type: "bin", op: t.op, left, right };
      } else return left;
    }
  }

  private startsFactor(t: Token | undefined): boolean {
    return t?.kind === "num" || t?.kind === "var" || t?.kind === "lparen";
  }

  private term(): Node {
    let left = this.unary();
    for (;;) {
      const t = this.peek();
      if (t?.kind === "op" && (t.op === "*" || t.op === "/")) {
        this.i++;
        const right = this.unary();
        left = { type: "bin", op: t.op, left, right };
      } else if (this.startsFactor(t)) {
        // Multiplicación implícita: 2n, 3(n+1), (n+1)(n-1), n2.
        const right = this.power();
        left = { type: "bin", op: "*", left, right };
      } else return left;
    }
  }

  private unary(): Node {
    const t = this.peek();
    if (t?.kind === "op" && (t.op === "-" || t.op === "+")) {
      this.i++;
      const arg = this.unary();
      return t.op === "-" ? { type: "neg", arg } : arg;
    }
    return this.power();
  }

  private power(): Node {
    const base = this.primary();
    const t = this.peek();
    if (t?.kind === "square") {
      this.i++;
      return { type: "bin", op: "^", left: base, right: { type: "num", value: 2 } };
    }
    if (t?.kind === "op" && t.op === "^") {
      this.i++;
      const exponent = this.unary();
      return { type: "bin", op: "^", left: base, right: exponent };
    }
    return base;
  }

  private primary(): Node {
    const t = this.next();
    if (!t) throw new ExpressionError("La expresión está incompleta.", this.srcLength);
    if (t.kind === "num") return { type: "num", value: t.value };
    if (t.kind === "var") return { type: "var", name: t.name };
    if (t.kind === "lparen") {
      if (this.peek()?.kind === "rparen") throw new ExpressionError("Hay un paréntesis vacío.", t.pos);
      const inner = this.expr();
      const close = this.next();
      if (close?.kind !== "rparen") throw new ExpressionError("Falta cerrar un paréntesis.", t.pos);
      return inner;
    }
    if (t.kind === "rparen") throw new ExpressionError("Hay un paréntesis que cierra de más.", t.pos);
    if (t.kind === "square") throw new ExpressionError("El ² tiene que ir después de un número o letra.", t.pos);
    if (t.op === "=") throw new ExpressionError("Escribe solo la expresión, sin el signo =.", t.pos);
    throw new ExpressionError("Hay dos operaciones seguidas o falta un número.", t.pos);
  }
}

function collectVariables(node: Node, acc: Set<string>): Set<string> {
  switch (node.type) {
    case "var":
      acc.add(node.name);
      break;
    case "neg":
      collectVariables(node.arg, acc);
      break;
    case "bin":
      collectVariables(node.left, acc);
      collectVariables(node.right, acc);
      break;
  }
  return acc;
}

export function parseExpression(src: string): ParseResult {
  try {
    const tokens = tokenize(src);
    const ast = new Parser(tokens, src.length).parse();
    return { ok: true, ast, variables: [...collectVariables(ast, new Set())].sort() };
  } catch (e) {
    if (e instanceof ExpressionError) return { ok: false, error: e.message, pos: e.pos };
    throw e;
  }
}

export function evaluate(node: Node, vars: Record<string, number>): number {
  switch (node.type) {
    case "num":
      return node.value;
    case "var": {
      const v = vars[node.name];
      if (v === undefined) return Number.NaN;
      return v;
    }
    case "neg":
      return -evaluate(node.arg, vars);
    case "bin": {
      const a = evaluate(node.left, vars);
      const b = evaluate(node.right, vars);
      switch (node.op) {
        case "+":
          return a + b;
        case "-":
          return a - b;
        case "*":
          return a * b;
        case "/":
          return a / b;
        case "^":
          return a ** b;
      }
    }
  }
}

/** Evalúa una expresión en texto. Devuelve null si no se puede interpretar. */
export function evaluateExpression(src: string, vars: Record<string, number>): number | null {
  const parsed = parseExpression(src);
  if (!parsed.ok) return null;
  const value = evaluate(parsed.ast, vars);
  return Number.isFinite(value) ? value : null;
}

const SAMPLE_POINTS = [0.37, 1.61, 2.9, -1.27, 4.43, 7.1, -3.7, 11.3];

function close(a: number, b: number): boolean {
  const scale = Math.max(1, Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= 1e-9 * scale;
}

/** ¿Dan lo mismo en todos los puntos de prueba? Ambas deben estar ya interpretadas. */
export function astEquivalent(a: Node, b: Node, variables: string[]): boolean {
  let compared = 0;
  for (let k = 0; k < SAMPLE_POINTS.length; k++) {
    const vars: Record<string, number> = {};
    variables.forEach((name, idx) => {
      // Cada variable recibe un valor distinto en cada punto.
      vars[name] = SAMPLE_POINTS[(k + idx * 3) % SAMPLE_POINTS.length]! + idx * 0.13;
    });
    const va = evaluate(a, vars);
    const vb = evaluate(b, vars);
    if (!Number.isFinite(va) || !Number.isFinite(vb)) continue;
    compared++;
    if (!close(va, vb)) return false;
  }
  return compared >= 3;
}

export type Comparison =
  | { status: "equivalent" }
  | { status: "not-equivalent" }
  | { status: "invalid"; message: string };

/**
 * Compara la respuesta del estudiante con una expresión de referencia.
 * `allowed` son las letras que puede usar (las del enunciado).
 */
export function compareExpressions(student: string, reference: string, allowed: string[]): Comparison {
  const s = parseExpression(student);
  if (!s.ok) return { status: "invalid", message: s.error };
  const r = parseExpression(reference);
  if (!r.ok) throw new Error(`Expresión de referencia inválida: «${reference}» (${r.error})`);
  const foreign = s.variables.filter((v) => !allowed.includes(v));
  if (foreign.length > 0) {
    const list = allowed.join(", ");
    return {
      status: "invalid",
      message:
        allowed.length === 1
          ? `Usa la letra ${list} (escribiste ${foreign.join(", ")}).`
          : `Usa solo las letras ${list}.`,
    };
  }
  const variables = [...new Set([...s.variables, ...r.variables, ...allowed])].sort();
  return astEquivalent(s.ast, r.ast, variables) ? { status: "equivalent" } : { status: "not-equivalent" };
}

/**
 * Da formato de lectura a una expresión escrita en texto plano:
 * "2n+3" → "2n + 3", "n^2" → "n²", "a*b" → "a · b", "-3+8" → "−3 + 8".
 */
export function formatExpression(src: string): string {
  let tokens: Token[];
  try {
    tokens = tokenize(src);
  } catch {
    return src;
  }
  const SUPERSCRIPT: Record<string, string> = { "2": "²", "3": "³" };
  let out = "";
  for (let idx = 0; idx < tokens.length; idx++) {
    const t = tokens[idx]!;
    const prev = tokens[idx - 1];
    switch (t.kind) {
      case "num":
        out += t.text.replace(".", ",");
        break;
      case "var":
        out += t.name;
        break;
      case "lparen":
        out += "(";
        break;
      case "rparen":
        out += ")";
        break;
      case "square":
        out += "²";
        break;
      case "op": {
        if (t.op === "^") {
          const exp = tokens[idx + 1];
          const sup = exp?.kind === "num" ? SUPERSCRIPT[exp.text] : undefined;
          if (sup) {
            out += sup;
            idx++; // el exponente ya se escribió
          } else out += "^";
          break;
        }
        const unary = (t.op === "-" || t.op === "+") && (!prev || prev.kind === "op" || prev.kind === "lparen");
        const symbol = t.op === "-" ? "−" : t.op === "*" ? "·" : t.op;
        out += unary ? symbol : ` ${symbol} `;
        break;
      }
    }
  }
  return out;
}
