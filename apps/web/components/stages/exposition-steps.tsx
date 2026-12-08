"use client";

import type { ExpositionStep, Reinforcement } from "@repo/content";
import { compareExpressions, evaluateExpression, formatExpression, parseNumberInput } from "@repo/engine";
import { useState } from "react";
import { ExpressionInput, NumberInput } from "../inputs";
import { MathText } from "../MathText";

type Track = (action: string, data?: Record<string, string | number | boolean>) => void;

/** ¿La línea es una fórmula (sin palabras)? */
export function isMathLine(line: string): boolean {
  return !/[a-záéíóúñ]{2,}/i.test(line);
}

function Line({ text }: { text: string }) {
  return isMathLine(text) ? <MathText expr={text} raw size="lg" /> : <span>{text}</span>;
}

/* ---------- Refuerzo ---------- */

export function ReinforcementCard({ reinforcement, onNext }: { reinforcement: Reinforcement; onNext: () => void }) {
  return (
    <div className="stack appear">
      <span className="chip chip-amber">Repaso rápido</span>
      <h2>{reinforcement.title}</h2>
      {reinforcement.body.map((t, k) => (
        <p key={k} className="muted">
          {t}
        </p>
      ))}
      <button className="btn btn-primary btn-block" type="button" onClick={onNext}>
        Entendido
      </button>
    </div>
  );
}

/* ---------- Historia ---------- */

export function StoryStep({
  step,
  onNext,
  track,
}: {
  step: Extract<ExpositionStep, { kind: "story" }>;
  onNext: () => void;
  track: Track;
}) {
  const [index, setIndex] = useState(0);
  const slide = step.slides[index]!;
  const last = index === step.slides.length - 1;
  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <div className="card stack-sm appear" key={index} style={{ minHeight: 220 }}>
        {slide.era ? <span className="eyebrow">{slide.era}</span> : null}
        <h3 className="display" style={{ fontSize: 26 }}>
          {slide.heading}
        </h3>
        <p className="muted">{slide.body}</p>
      </div>
      <div className="row" style={{ justifyContent: "center" }} aria-hidden>
        {step.slides.map((_, k) => (
          <span
            key={k}
            style={{
              width: k === index ? 22 : 8,
              height: 8,
              borderRadius: 99,
              background: k <= index ? "var(--violet)" : "var(--border-strong)",
              transition: "all 0.2s",
            }}
          />
        ))}
      </div>
      <div className="row">
        <button
          className="btn btn-ghost"
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          Atrás
        </button>
        <button
          className="btn btn-primary"
          style={{ flex: 1 }}
          type="button"
          onClick={() => {
            if (last) {
              track("story-finished", { stepId: step.id });
              onNext();
            } else setIndex((i) => i + 1);
          }}
        >
          {last ? "Continuar" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Concepto ---------- */

export function ConceptStep({ step, onNext }: { step: Extract<ExpositionStep, { kind: "concept" }>; onNext: () => void }) {
  return (
    <div className="stack appear">
      <h2>{step.title}</h2>
      {step.body.map((t, k) => (
        <p key={k} className={k === 0 ? "" : "muted"}>
          {t}
        </p>
      ))}
      {step.example ? (
        <div className="card-inset stack-sm">
          <span className="label">{step.example.label}</span>
          {step.example.lines.map((l, k) => (
            <div key={k} className={isMathLine(l) ? "" : "small muted"}>
              <Line text={l} />
            </div>
          ))}
        </div>
      ) : null}
      {step.warning ? <div className="notice notice-hint">⚠️ {step.warning}</div> : null}
      <button className="btn btn-primary btn-block" type="button" onClick={onNext}>
        Entendido
      </button>
    </div>
  );
}

/* ---------- La máquina misteriosa ---------- */

export function MachineStep({
  step,
  onNext,
  track,
}: {
  step: Extract<ExpositionStep, { kind: "machine" }>;
  onNext: () => void;
  track: Track;
}) {
  const [input, setInput] = useState("");
  const [tries, setTries] = useState<{ in: number; out: number }[]>([]);
  const [pulse, setPulse] = useState(0);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [solved, setSolved] = useState(false);

  const distinct = new Set(tries.map((t) => t.in)).size;
  const canGuess = distinct >= step.minTries;
  const last = tries[tries.length - 1];

  const run = () => {
    const value = parseNumberInput(input);
    if (value === null) return;
    const out = evaluateExpression(step.rule, { [step.variable]: value });
    if (out === null) return;
    setTries((t) => [...t, { in: value, out }]);
    setPulse((p) => p + 1);
    setInput("");
    track("machine-try", { stepId: step.id, value });
  };

  const check = () => {
    const cmp = compareExpressions(guess, step.rule, [step.variable]);
    if (cmp.status === "invalid") {
      setFeedback({ ok: false, text: cmp.message });
      return;
    }
    if (cmp.status === "equivalent") {
      setSolved(true);
      setFeedback({ ok: true, text: step.reveal });
      track("machine-solved", { stepId: step.id, wrongGuesses });
      return;
    }
    const known = step.wrongAnswers.find(
      (w) => compareExpressions(guess, w.expression, [step.variable]).status === "equivalent",
    );
    setWrongGuesses((n) => n + 1);
    setFeedback({ ok: false, text: known?.feedback ?? step.fallbackFeedback });
    track("machine-guess", { stepId: step.id, result: "incorrect" });
  };

  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <p className="muted">{step.intro}</p>

      <div className="card stack" style={{ alignItems: "center" }}>
        <div className="row" style={{ justifyContent: "center", gap: 10, width: "100%" }}>
          <div className="card-inset" style={{ minWidth: 72, textAlign: "center" }}>
            <div className="tiny muted">Entra</div>
            <div className="display" style={{ fontSize: 28 }}>
              {last ? last.in : "·"}
            </div>
          </div>
          <span aria-hidden className="muted">
            →
          </span>
          <div
            key={pulse}
            className={pulse ? "pop" : ""}
            style={{
              minWidth: 92,
              height: 92,
              padding: "0 10px",
              borderRadius: 20,
              display: "grid",
              placeItems: "center",
              background: "radial-gradient(circle at 30% 30%, var(--violet-strong), var(--violet) 60%, #3a32b8)",
              boxShadow: "0 10px 30px var(--violet-glow)",
              fontSize: solved ? 18 : 34,
            }}
            aria-label="Máquina"
          >
            {solved ? <MathText expr={step.rule} className="math-on-accent" /> : "?"}
          </div>
          <span aria-hidden className="muted">
            →
          </span>
          <div className="card-inset" style={{ minWidth: 72, textAlign: "center" }}>
            <div className="tiny muted">Sale</div>
            <div className="display" style={{ fontSize: 28, color: "var(--teal)" }}>
              {last ? last.out : "·"}
            </div>
          </div>
        </div>

        {!solved ? (
          <div className="row" style={{ width: "100%" }}>
            <div style={{ flex: 1 }}>
              <NumberInput id={`machine-${step.id}`} value={input} onChange={setInput} onSubmit={run} label="Mete un número" />
            </div>
            <button className="btn btn-primary" type="button" onClick={run} style={{ alignSelf: "flex-end" }} disabled={!input}>
              Probar
            </button>
          </div>
        ) : null}

        {tries.length > 0 ? (
          <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--ff-display)" }}>
            <thead>
              <tr className="tiny muted">
                <th style={{ textAlign: "left", padding: 4 }}>Entra ({step.variable})</th>
                <th style={{ textAlign: "left", padding: 4 }}>Sale</th>
              </tr>
            </thead>
            <tbody>
              {tries.slice(-6).map((t, k) => (
                <tr key={k} style={{ borderTop: "1px solid var(--border)" }}>
                  <td style={{ padding: 4 }}>{t.in}</td>
                  <td style={{ padding: 4, color: "var(--teal)" }}>{t.out}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>

      {!canGuess ? (
        <p className="small muted">
          Prueba al menos {step.minTries} números distintos. Llevas {distinct}.
        </p>
      ) : !solved ? (
        <div className="stack appear">
          <ExpressionInput
            id={`guess-${step.id}`}
            value={guess}
            onChange={(v) => {
              setGuess(v);
              setFeedback(null);
            }}
            variables={[step.variable]}
            onSubmit={check}
            label={step.guessPrompt}
          />
          <div className="row">
            <button className="btn btn-primary" style={{ flex: 1 }} type="button" onClick={check} disabled={!guess.trim()}>
              Comprobar regla
            </button>
            {wrongGuesses >= 3 ? (
              <button
                className="btn btn-quiet"
                type="button"
                onClick={() => {
                  setSolved(true);
                  setFeedback({ ok: true, text: step.reveal });
                  track("machine-revealed", { stepId: step.id });
                }}
              >
                Ver la regla
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      {feedback ? (
        <div className={`notice ${feedback.ok ? "notice-success" : "notice-error"} appear`} role="status">
          {feedback.text}
        </div>
      ) : null}

      {solved ? (
        <button className="btn btn-primary btn-block" type="button" onClick={onNext}>
          Continuar
        </button>
      ) : null}
    </div>
  );
}

/* ---------- El traductor ---------- */

const TILE_LABEL: Record<string, string> = { "-": "−", "*": "·", "^2": "²" };

export function TranslatorStep({
  step,
  onNext,
  track,
}: {
  step: Extract<ExpositionStep, { kind: "translator" }>;
  onNext: () => void;
  track: Track;
}) {
  const [taskIndex, setTaskIndex] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [wrong, setWrong] = useState(0);
  const task = step.tasks[taskIndex]!;
  const expr = built.map((i) => task.tiles[i]).join("");
  const solved = feedback?.ok === true;
  const lastTask = taskIndex === step.tasks.length - 1;

  const check = () => {
    const cmp = compareExpressions(expr, task.answer, ["n"]);
    if (cmp.status === "invalid") {
      setFeedback({ ok: false, text: cmp.message });
      return;
    }
    if (cmp.status === "equivalent") {
      setFeedback({ ok: true, text: task.feedback });
      track("translator-solved", { stepId: step.id, taskId: task.id, wrong });
      return;
    }
    const nextWrong = wrong + 1;
    setWrong(nextWrong);
    setFeedback({
      ok: false,
      text:
        nextWrong >= 2
          ? `Pista: ${task.feedback}`
          : "Todavía no. Lee la frase por partes y prueba tu expresión con un número, por ejemplo n = 10.",
    });
    track("translator-wrong", { stepId: step.id, taskId: task.id, expression: expr });
  };

  return (
    <div className="stack">
      <div className="spread">
        <h2>{step.title}</h2>
        <span className="tiny muted">
          {taskIndex + 1} de {step.tasks.length}
        </span>
      </div>
      <p className="muted">{step.intro}</p>
      <div className="card stack">
        <p className="display" style={{ fontSize: 22, color: "var(--text-accent)" }}>
          «{task.phrase}»
        </p>
        <div
          className="card-inset"
          style={{ minHeight: 64, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 6 }}
          aria-label="Tu expresión"
        >
          {built.length === 0 ? (
            <span className="small muted">Toca las fichas para armar la expresión</span>
          ) : (
            built.map((tileIdx, k) => (
              <button
                key={k}
                type="button"
                className="key"
                style={{ minWidth: 44, borderColor: "var(--violet)" }}
                disabled={solved}
                onClick={() => {
                  setBuilt((b) => b.filter((_, j) => j !== k));
                  setFeedback(null);
                }}
                aria-label={`Quitar ${task.tiles[tileIdx]}`}
              >
                {/^[a-z]$/.test(task.tiles[tileIdx]!) ? <i>{task.tiles[tileIdx]}</i> : (TILE_LABEL[task.tiles[tileIdx]!] ?? task.tiles[tileIdx])}
              </button>
            ))
          )}
        </div>
        {built.length > 0 ? (
          <p className="small muted" style={{ textAlign: "center" }}>
            Se lee: <MathText expr={formatExpression(expr)} raw />
          </p>
        ) : null}
        <div className="keys">
          {task.tiles.map((t, i) => (
            <button
              key={`${task.id}-${i}`}
              type="button"
              className="key"
              disabled={built.includes(i) || solved}
              onClick={() => {
                setBuilt((b) => [...b, i]);
                setFeedback(null);
              }}
            >
              {/^[a-z]$/.test(t) ? <i>{t}</i> : (TILE_LABEL[t] ?? t)}
            </button>
          ))}
        </div>
      </div>
      {feedback ? (
        <div className={`notice ${feedback.ok ? "notice-success" : "notice-error"} appear`} role="status">
          {feedback.text}
        </div>
      ) : null}
      {!solved ? (
        <div className="row">
          <button className="btn btn-ghost" type="button" onClick={() => setBuilt([])} disabled={built.length === 0}>
            Borrar
          </button>
          <button className="btn btn-primary" style={{ flex: 1 }} type="button" onClick={check} disabled={built.length === 0}>
            Comprobar
          </button>
        </div>
      ) : (
        <button
          className="btn btn-primary btn-block"
          type="button"
          onClick={() => {
            if (lastTask) onNext();
            else {
              setTaskIndex((i) => i + 1);
              setBuilt([]);
              setFeedback(null);
              setWrong(0);
            }
          }}
        >
          {lastTask ? "Continuar" : "Siguiente frase"}
        </button>
      )}
    </div>
  );
}

/* ---------- El deslizador ---------- */

function substitute(expression: string, variable: string, value: number): string {
  return expression
    .replace(new RegExp(`(\\d)${variable}`, "g"), `$1·${value}`)
    .replace(new RegExp(variable, "g"), String(value));
}

export function SliderStep({
  step,
  onNext,
  track,
}: {
  step: Extract<ExpositionStep, { kind: "slider" }>;
  onNext: () => void;
  track: Track;
}) {
  const [value, setValue] = useState(Math.min(step.max, step.min + 1));
  const [achieved, setAchieved] = useState(false);
  const [moves, setMoves] = useState(0);
  const result = evaluateExpression(step.expression, { [step.variable]: value }) ?? 0;
  const maxResult = evaluateExpression(step.expression, { [step.variable]: step.max }) ?? 1;

  return (
    <div className="stack">
      <h2>{step.title}</h2>
      <p className="muted">{step.intro}</p>
      <div className="card stack" style={{ textAlign: "center" }}>
        <MathText expr={step.expression} size="xl" />
        <p className="display" style={{ fontSize: 24 }}>
          <MathText expr={formatExpression(substitute(step.expression, step.variable, value))} raw /> ={" "}
          <span style={{ color: "var(--teal)" }}>{result}</span>
        </p>
        <div
          aria-hidden
          style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center", minHeight: 40 }}
        >
          {Array.from({ length: Math.max(0, Math.min(40, Math.round(result))) }, (_, k) => (
            <span
              key={k}
              style={{
                width: 14,
                height: 14,
                borderRadius: 4,
                background: result === step.challenge.targetValue ? "var(--teal)" : "var(--violet)",
                opacity: 0.55 + (0.45 * k) / Math.max(1, maxResult),
              }}
            />
          ))}
        </div>
        <label className="stack-sm" htmlFor={`slider-${step.id}`}>
          <span className="label">
            <MathText expr={step.variable} /> = {value}
          </span>
          <input
            id={`slider-${step.id}`}
            type="range"
            min={step.min}
            max={step.max}
            step={1}
            value={value}
            onChange={(e) => {
              const v = Number(e.target.value);
              setValue(v);
              setMoves((m) => m + 1);
              const r = evaluateExpression(step.expression, { [step.variable]: v });
              if (r === step.challenge.targetValue && !achieved) {
                setAchieved(true);
                track("slider-solved", { stepId: step.id, moves: moves + 1 });
              }
            }}
            style={{ width: "100%", accentColor: "var(--violet)", height: 32 }}
          />
        </label>
      </div>
      <div className={`notice ${achieved ? "notice-success" : "notice-info"}`} role="status">
        {achieved ? step.challenge.success : step.challenge.prompt}
      </div>
      <button className="btn btn-primary btn-block" type="button" onClick={onNext} disabled={!achieved}>
        Continuar
      </button>
    </div>
  );
}
