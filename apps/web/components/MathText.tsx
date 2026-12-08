import { formatExpression } from "@repo/engine";
import { Fragment } from "react";

/**
 * Muestra una expresión con formato de lectura: "2n+3" → 2n + 3, con las letras resaltadas.
 * `raw` evita el formateo (para texto que ya viene listo, como "80 − 2 · v = 30").
 */
export function MathText({
  expr,
  size,
  raw = false,
  className = "",
}: {
  expr: string;
  size?: "lg" | "xl";
  raw?: boolean;
  className?: string;
}) {
  const text = raw ? expr : formatExpression(expr);
  const parts = text.split(/([a-zñ])/);
  return (
    <span className={`math ${size ? `math-${size}` : ""} ${className}`} aria-label={text}>
      {parts.map((p, k) => (/^[a-zñ]$/.test(p) ? <i key={k}>{p}</i> : <Fragment key={k}>{p}</Fragment>))}
    </span>
  );
}
