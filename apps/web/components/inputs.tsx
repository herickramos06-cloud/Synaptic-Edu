"use client";

import { formatExpression, parseExpression } from "@repo/engine";
import { useRef, type KeyboardEvent } from "react";
import { MathText } from "./MathText";

const OPERATOR_KEYS = [
  { label: "+", insert: "+" },
  { label: "−", insert: "-" },
  { label: "·", insert: "·" },
  { label: "/", insert: "/" },
  { label: "(", insert: "(" },
  { label: ")", insert: ")" },
  { label: "²", insert: "²" },
];

function onEnter(handler?: () => void) {
  return (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && handler) {
      e.preventDefault();
      handler();
    }
  };
}

/** Campo para escribir expresiones, con teclas de ayuda y vista previa de lo que se entendió. */
export function ExpressionInput({
  value,
  onChange,
  variables,
  onSubmit,
  disabled = false,
  id,
  label = "Tu respuesta",
}: {
  value: string;
  onChange: (v: string) => void;
  variables: string[];
  onSubmit?: () => void;
  disabled?: boolean;
  id: string;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const insert = (text: string) => {
    const el = ref.current;
    if (!el) return onChange(value + text);
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + text.length, start + text.length);
    });
  };

  const backspace = () => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    if (start === end && start === 0) return;
    const from = start === end ? start - 1 : start;
    onChange(value.slice(0, from) + value.slice(end));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(from, from);
    });
  };

  const parsed = value.trim() ? parseExpression(value) : null;

  return (
    <div className="stack-sm">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className="field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onEnter(onSubmit)}
        disabled={disabled}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        inputMode="text"
        placeholder={`Por ejemplo: 2${variables[0] ?? "n"} + 1`}
      />
      <div className="keys" aria-label="Teclas de ayuda">
        {variables.map((v) => (
          <button key={v} type="button" className="key" onClick={() => insert(v)} disabled={disabled}>
            <i>{v}</i>
          </button>
        ))}
        {OPERATOR_KEYS.map((k) => (
          <button key={k.label} type="button" className="key" onClick={() => insert(k.insert)} disabled={disabled}>
            {k.label}
          </button>
        ))}
        <button type="button" className="key" onClick={backspace} disabled={disabled} aria-label="Borrar">
          ⌫
        </button>
      </div>
      <p className="small muted" aria-live="polite" style={{ minHeight: 24 }}>
        {parsed?.ok ? (
          <>
            Leo: <MathText expr={formatExpression(value)} raw />
          </>
        ) : parsed && !parsed.ok ? (
          <span>{parsed.error}</span>
        ) : null}
      </p>
    </div>
  );
}

/** Campo numérico grande, con botón de signo menos (algunos teclados móviles no lo tienen). */
export function NumberInput({
  value,
  onChange,
  onSubmit,
  unit,
  disabled = false,
  id,
  label = "Tu respuesta",
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  unit?: string;
  disabled?: boolean;
  id: string;
  label?: string;
}) {
  const toggleSign = () => onChange(value.startsWith("-") ? value.slice(1) : `-${value}`);
  return (
    <div className="stack-sm">
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="row">
        <button
          type="button"
          className="key"
          style={{ width: 56, minHeight: 56 }}
          onClick={toggleSign}
          disabled={disabled}
          aria-label="Cambiar signo"
        >
          ±
        </button>
        <input
          id={id}
          className="field"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.,\-−]/g, ""))}
          onKeyDown={onEnter(onSubmit)}
          disabled={disabled}
          inputMode="decimal"
          autoComplete="off"
          placeholder="?"
        />
        {unit ? <span className="muted small">{unit}</span> : null}
      </div>
    </div>
  );
}
