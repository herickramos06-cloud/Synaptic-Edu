"use client";

import type { Item } from "@repo/content";
import { gradeItem, parseNumberInput, type Grade, type Response } from "@repo/engine";
import { useMemo, useState } from "react";
import type { TutorRequestBase } from "../lib/tutor-request";
import { ExpressionInput, NumberInput } from "./inputs";
import { MathText } from "./MathText";
import { TutorChat } from "./TutorChat";

export interface ItemResult {
  solved: boolean;
  errors: number;
  hinted: boolean;
  misconceptions: string[];
}

export type ItemEvent =
  | { type: "answer"; result: Grade["result"]; attempt: number; misconception?: string }
  | { type: "hint" }
  | { type: "tutor-open" }
  | { type: "tutor-message"; role: "student" | "tutor"; chars: number };

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Un ejercicio. En modo "diagnostic" se responde una vez y no se muestra si fue correcto.
 * En modo "practice" hay pistas, feedback por error típico, hasta `maxTries` intentos y el
 * tutor se abre al llegar a `tutorThreshold` errores en este ejercicio.
 */
export function ItemCard({
  item,
  mode,
  maxTries = 3,
  tutorThreshold = null,
  tutorRequest,
  onEvent,
  onDone,
  doneLabel = "Siguiente",
}: {
  item: Item;
  mode: "diagnostic" | "practice";
  maxTries?: number;
  tutorThreshold?: number | null;
  tutorRequest?: TutorRequestBase;
  onEvent?: (e: ItemEvent) => void;
  onDone: (r: ItemResult) => void;
  doneLabel?: string;
}) {
  const [choice, setChoice] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [errors, setErrors] = useState(0);
  const [hinted, setHinted] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: Grade["result"]; text: string } | null>(null);
  const [status, setStatus] = useState<"answering" | "solved" | "missed">("answering");
  const [wrongOptions, setWrongOptions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [misconceptions, setMisconceptions] = useState<string[]>([]);
  const [tutorOpen, setTutorOpen] = useState(false);

  const finished = status !== "answering";
  const result: ItemResult = { solved: status === "solved", errors, hinted, misconceptions };

  const buildResponse = (): { response: Response; shown: string } | { invalid: string } => {
    if (item.type === "multiple-choice") {
      if (!choice) return { invalid: "Elige una opción." };
      return {
        response: { kind: "choice", optionId: choice },
        shown: item.options.find((o) => o.id === choice)?.text ?? choice,
      };
    }
    if (item.type === "numeric") {
      const value = parseNumberInput(text);
      if (value === null) return { invalid: "Escribe un número." };
      return { response: { kind: "number", value }, shown: text.trim() };
    }
    if (!text.trim()) return { invalid: "Escribe tu expresión." };
    return { response: { kind: "expression", text }, shown: text.trim() };
  };

  const submit = () => {
    if (finished) return;
    const built = buildResponse();
    if ("invalid" in built) {
      setFeedback({ kind: "invalid", text: built.invalid });
      return;
    }
    const grade = gradeItem(item, built.response);
    const attempt = errors + 1;

    if (mode === "diagnostic") {
      if (grade.result === "invalid") {
        setFeedback({ kind: "invalid", text: grade.feedback });
        return;
      }
      onEvent?.({ type: "answer", result: grade.result, attempt: 1 });
      onDone({ solved: grade.result === "correct", errors: grade.result === "correct" ? 0 : 1, hinted: false, misconceptions: [] });
      return;
    }

    onEvent?.({
      type: "answer",
      result: grade.result,
      attempt,
      ...(grade.result === "incorrect" && grade.misconception ? { misconception: grade.misconception } : {}),
    });
    setFeedback({ kind: grade.result, text: grade.feedback });
    if (grade.result === "invalid") return;
    setAnswers((a) => [...a, built.shown]);

    if (grade.result === "correct") {
      setStatus("solved");
      return;
    }
    const nextErrors = errors + 1;
    setErrors(nextErrors);
    if (grade.misconception) setMisconceptions((m) => [...m, grade.misconception!]);
    if (item.type === "multiple-choice" && choice) {
      setWrongOptions((w) => [...w, choice]);
      setChoice(null);
    }
    if (nextErrors >= maxTries) {
      setStatus("missed");
    } else if (tutorThreshold !== null && nextErrors >= tutorThreshold && tutorRequest && !tutorOpen) {
      setTutorOpen(true);
      onEvent?.({ type: "tutor-open" });
    }
  };

  const askHint = () => {
    if (hinted) return;
    setHinted(true);
    onEvent?.({ type: "hint" });
  };

  const chatRequest = useMemo<TutorRequestBase | null>(() => {
    if (!tutorRequest) return null;
    const last = misconceptions[misconceptions.length - 1];
    return { ...tutorRequest, itemId: item.id, studentAnswers: answers, ...(last ? { misconceptionId: last } : {}) };
  }, [tutorRequest, item.id, answers, misconceptions]);

  return (
    <div className="stack appear">
      {item.context ? <div className="card-inset">{item.context}</div> : null}
      <h3>{item.prompt}</h3>
      {item.type === "translate" ? (
        <p className="display" style={{ fontSize: 22, color: "var(--text-accent)" }}>
          «{item.phrase}»
        </p>
      ) : null}

      {item.type === "multiple-choice" ? (
        <div className="stack-sm" role="group" aria-label="Opciones">
          {item.options.map((o, k) => {
            const isWrong = wrongOptions.includes(o.id);
            const isCorrectShown = finished && o.correct && mode === "practice";
            return (
              <button
                key={o.id}
                type="button"
                className={`option ${isWrong ? "is-wrong" : ""} ${isCorrectShown ? "is-correct" : ""}`}
                aria-pressed={choice === o.id}
                disabled={finished || isWrong}
                onClick={() => {
                  setChoice(o.id);
                  setFeedback(null);
                }}
              >
                <span className="option-key">{LETTERS[k]}</span>
                <span>{o.text}</span>
              </button>
            );
          })}
        </div>
      ) : item.type === "numeric" ? (
        <NumberInput
          id={`in-${item.id}`}
          value={text}
          onChange={(v) => {
            setText(v);
            if (feedback?.kind === "invalid") setFeedback(null);
          }}
          onSubmit={submit}
          disabled={finished}
          {...(item.unit ? { unit: item.unit } : {})}
        />
      ) : (
        <ExpressionInput
          id={`in-${item.id}`}
          value={text}
          onChange={(v) => {
            setText(v);
            if (feedback?.kind === "invalid") setFeedback(null);
          }}
          variables={item.variables}
          onSubmit={submit}
          disabled={finished}
        />
      )}

      {hinted && !finished ? <div className="notice notice-hint">💡 {item.hint}</div> : null}

      {feedback ? (
        <div
          className={`notice ${feedback.kind === "correct" ? "notice-success" : feedback.kind === "incorrect" ? "notice-error" : "notice-info"} appear`}
          role="status"
        >
          {feedback.kind === "correct" ? <strong>¡Eso es! </strong> : null}
          {feedback.text}
        </div>
      ) : null}

      {status === "missed" ? (
        <div className="notice notice-info appear">
          <strong>Así se resuelve: </strong>
          {item.explanation}
          <div className="small muted" style={{ marginTop: 6 }}>
            Lo vamos a repasar más adelante. Equivocarse es parte de aprender.
          </div>
        </div>
      ) : null}

      {tutorOpen && chatRequest && !finished ? (
        <TutorChat
          request={chatRequest}
          autoStart
          maxExchanges={3}
          onMessage={(role, t) => onEvent?.({ type: "tutor-message", role, chars: t.length })}
        />
      ) : null}

      <div className="row-wrap">
        {!finished ? (
          <>
            <button className="btn btn-primary" type="button" onClick={submit} style={{ flex: 1 }}>
              {mode === "diagnostic" ? "Responder" : "Comprobar"}
            </button>
            {mode === "practice" && !hinted ? (
              <button className="btn btn-ghost" type="button" onClick={askHint}>
                Pista
              </button>
            ) : null}
            {mode === "practice" && errors > 0 && !tutorOpen && tutorRequest ? (
              <button
                className="btn btn-quiet"
                type="button"
                onClick={() => {
                  setTutorOpen(true);
                  onEvent?.({ type: "tutor-open" });
                }}
              >
                Hablar con el tutor
              </button>
            ) : null}
          </>
        ) : (
          <button className="btn btn-primary btn-block" type="button" onClick={() => onDone(result)}>
            {doneLabel}
          </button>
        )}
      </div>
      {mode === "practice" && !finished && maxTries > 1 && errors > 0 ? (
        <p className="tiny muted">
          Intento {Math.min(errors + 1, maxTries)} de {maxTries}
        </p>
      ) : null}
    </div>
  );
}

/** Expresión grande y centrada (revelaciones, fórmulas). */
export function BigFormula({ expr, raw = false }: { expr: string; raw?: boolean }) {
  return (
    <div className="card-inset pop" style={{ textAlign: "center", padding: "24px 12px" }}>
      <MathText expr={expr} size="xl" raw={raw} />
    </div>
  );
}
