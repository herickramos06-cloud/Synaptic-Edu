"use client";

import { checkProject, parseNumberInput, type ProjectDraft } from "@repo/engine";
import { useMemo, useState } from "react";
import type { TutorRequestBase } from "../../lib/tutor-request";
import { ExpressionInput } from "../inputs";
import { MathText } from "../MathText";
import { ShareCard, type ShareCardData } from "../ShareCard";
import { TutorChat } from "../TutorChat";
import type { StageProps } from "./types";

type Step = "situacion" | "letra" | "formula" | "valores" | "tarjeta";
const STEPS: Step[] = ["situacion", "letra", "formula", "valores", "tarjeta"];

export function ProjectStage({ module, progress, update, track, now, onComplete }: StageProps) {
  const project = module.project;
  const saved = progress.project;
  const [step, setStep] = useState<Step>(saved ? "tarjeta" : "situacion");
  const [situationId, setSituationId] = useState(saved?.situationId ?? "");
  const [variable, setVariable] = useState(saved?.variable ?? "");
  const [meaning, setMeaning] = useState(saved?.meaning ?? "");
  const [expression, setExpression] = useState(saved?.expression ?? "");
  const [values, setValues] = useState<{ input: string; output: string }[]>(
    saved
      ? saved.values.map((v) => ({ input: String(v.input), output: String(v.output) }))
      : Array.from({ length: project.valuesToEvaluate }, () => ({ input: "", output: "" })),
  );
  const [showExample, setShowExample] = useState(false);
  const [checked, setChecked] = useState(false);

  const situation = project.situations.find((s) => s.id === situationId);
  const letter = variable.trim().toLowerCase();

  const draft: ProjectDraft = {
    situationId,
    variable: letter,
    meaning,
    expression,
    values: values.map((v) => ({ input: parseNumberInput(v.input), output: parseNumberInput(v.output) })),
  };
  const check = checkProject(module, draft);

  const tutorRequest = useMemo<TutorRequestBase | null>(() => {
    if (!saved) return null;
    return {
      purpose: "project-feedback",
      moduleId: module.id,
      project: {
        situationId: saved.situationId,
        variable: saved.variable,
        meaning: saved.meaning,
        expression: saved.expression,
        values: saved.values,
      },
    };
  }, [module.id, saved]);

  const card = useMemo<ShareCardData | null>(
    () =>
      saved
        ? {
            title: project.title,
            situation: project.situations.find((s) => s.id === saved.situationId)?.label ?? "",
            variable: saved.variable,
            meaning: saved.meaning,
            expression: saved.expression,
            values: saved.values,
            footer: project.shareCardFooter,
          }
        : null,
    [saved, project],
  );

  const stepIndex = STEPS.indexOf(step);

  const submit = () => {
    setChecked(true);
    if (!check.ready) return;
    const submission = {
      situationId,
      variable: letter,
      meaning: meaning.trim(),
      expression: expression.trim(),
      values: check.values.map((v) => ({ input: v.input!, output: v.output! })),
      submittedAt: now().toISOString(),
    };
    update((p) => ({ ...p, project: submission }));
    track("project-submitted", { situationId, expression: submission.expression });
    setStep("tarjeta");
  };

  return (
    <div className="stack">
      <div className="spread">
        <p className="eyebrow">Proyecto · {project.title}</p>
        <span className="tiny muted">
          Paso {stepIndex + 1} de {STEPS.length}
        </span>
      </div>

      {step === "situacion" ? (
        <div className="stack appear">
          <h2>¿Qué quieres describir con una fórmula?</h2>
          <p className="muted">{project.intro}</p>
          <div className="stack-sm">
            {project.situations.map((s) => (
              <button
                key={s.id}
                type="button"
                className="option"
                aria-pressed={situationId === s.id}
                onClick={() => setSituationId(s.id)}
              >
                <span>
                  <strong>{s.label}</strong>
                  <br />
                  <span className="small muted">{s.prompt}</span>
                </span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary btn-block" type="button" disabled={!situation} onClick={() => setStep("letra")}>
            Siguiente
          </button>
        </div>
      ) : null}

      {step === "letra" && situation ? (
        <div className="stack appear">
          <h2>Elige tu letra</h2>
          <p className="muted">{situation.prompt} ¿Qué es lo que cambia? Ponle una letra.</p>
          <div className="row">
            <div className="stack-sm" style={{ width: 90 }}>
              <label className="label" htmlFor="pj-letter">
                Letra
              </label>
              <input
                id="pj-letter"
                className="field"
                style={{ textAlign: "center" }}
                maxLength={1}
                value={variable}
                autoCapitalize="none"
                autoComplete="off"
                onChange={(e) => setVariable(e.target.value.replace(/[^a-zA-Z]/g, "").toLowerCase())}
                placeholder={situation.example.variable}
              />
            </div>
            <div className="stack-sm" style={{ flex: 1 }}>
              <label className="label" htmlFor="pj-meaning">
                Qué representa
              </label>
              <input
                id="pj-meaning"
                className="field field-text"
                value={meaning}
                maxLength={80}
                onChange={(e) => setMeaning(e.target.value)}
                placeholder={situation.example.meaning}
                autoComplete="off"
              />
            </div>
          </div>
          {checked && !check.variable.ok ? <div className="notice notice-error">{check.variable.message}</div> : null}
          <div className="row">
            <button className="btn btn-ghost" type="button" onClick={() => setStep("situacion")}>
              Atrás
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              type="button"
              onClick={() => {
                setChecked(true);
                if (check.variable.ok) {
                  setChecked(false);
                  setStep("formula");
                }
              }}
            >
              Siguiente
            </button>
          </div>
        </div>
      ) : null}

      {step === "formula" && situation ? (
        <div className="stack appear">
          <h2>Escribe tu fórmula</h2>
          <p className="muted">
            Usa la letra <MathText expr={letter} /> ({meaning}). Piensa: ¿qué parte es fija y qué parte depende de{" "}
            <MathText expr={letter} />?
          </p>
          <ExpressionInput id="pj-expr" value={expression} onChange={setExpression} variables={[letter]} label="Tu fórmula" />
          <button className="btn btn-quiet" type="button" onClick={() => setShowExample((s) => !s)} style={{ alignSelf: "flex-start" }}>
            {showExample ? "Ocultar ejemplo" : "Ver un ejemplo"}
          </button>
          {showExample ? (
            <div className="card-inset small">
              Ejemplo para «{situation.label}»: <MathText expr={situation.example.expression} />, donde{" "}
              <MathText expr={situation.example.variable} /> = {situation.example.meaning}.
            </div>
          ) : null}
          {checked && !check.expression.ok ? <div className="notice notice-error">{check.expression.message}</div> : null}
          <div className="row">
            <button className="btn btn-ghost" type="button" onClick={() => setStep("letra")}>
              Atrás
            </button>
            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              type="button"
              onClick={() => {
                setChecked(true);
                if (check.expression.ok) {
                  setChecked(false);
                  setStep("valores");
                }
              }}
            >
              Siguiente
            </button>
          </div>
        </div>
      ) : null}

      {step === "valores" ? (
        <div className="stack appear">
          <h2>Pruébala con {project.valuesToEvaluate} números</h2>
          <p className="muted">
            Elige {project.valuesToEvaluate} valores distintos para <MathText expr={letter} /> y calcula el resultado de{" "}
            <MathText expr={expression} />.
          </p>
          {values.map((v, k) => {
            const vc = check.values[k];
            return (
              <div key={k} className="row">
                <span className="math" style={{ width: 28 }}>
                  <i>{letter}</i> =
                </span>
                <input
                  className="field"
                  style={{ width: 90 }}
                  inputMode="decimal"
                  value={v.input}
                  aria-label={`Valor ${k + 1} de ${letter}`}
                  onChange={(e) => setValues((vs) => vs.map((x, j) => (j === k ? { ...x, input: e.target.value } : x)))}
                />
                <span aria-hidden>→</span>
                <input
                  className="field"
                  style={{ flex: 1, borderColor: checked && vc ? (vc.ok ? "var(--teal)" : "var(--coral)") : undefined }}
                  inputMode="decimal"
                  value={v.output}
                  aria-label={`Resultado ${k + 1}`}
                  onChange={(e) => setValues((vs) => vs.map((x, j) => (j === k ? { ...x, output: e.target.value } : x)))}
                />
              </div>
            );
          })}
          {checked && !check.valuesOk ? (
            <div className="notice notice-error">
              {new Set(draft.values.map((v) => v.input)).size < draft.values.length
                ? "Usa números distintos para la letra."
                : "Revisa los resultados marcados en rojo: reemplaza la letra por el número y haz la cuenta paso a paso."}
            </div>
          ) : null}
          <div className="row">
            <button className="btn btn-ghost" type="button" onClick={() => setStep("formula")}>
              Atrás
            </button>
            <button className="btn btn-primary" style={{ flex: 1 }} type="button" onClick={submit}>
              Crear mi tarjeta
            </button>
          </div>
        </div>
      ) : null}

      {step === "tarjeta" && saved && card && tutorRequest ? (
        <div className="stack appear">
          <div className="card card-success stack-sm pop">
            <span className="chip chip-teal">Proyecto completo</span>
            <h2>Creaste tu propia fórmula.</h2>
            <div className="stack-sm small">
              {project.rubric.map((r) => (
                <span key={r.id}>
                  {r.automatic ? "✓" : "✦"} {r.label}
                  {r.automatic ? "" : " — lo comenta el tutor"}
                </span>
              ))}
            </div>
          </div>
          <TutorChat
            request={tutorRequest}
            autoStart
            maxExchanges={1}
            title="Comentario del tutor"
            onMessage={(role, t) => track("tutor-message", { role, chars: t.length, context: "proyecto" })}
          />
          <ShareCard data={card} onShared={(how) => track("interaction", { action: "share-card", how })} />
          <button className="btn btn-primary btn-block" type="button" onClick={onComplete}>
            Terminar el módulo
          </button>
        </div>
      ) : null}
    </div>
  );
}
