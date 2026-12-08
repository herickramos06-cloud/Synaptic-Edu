"use client";

import { evaluateDiagnostic } from "@repo/engine";
import { useState } from "react";
import { ItemCard } from "../ItemCard";
import type { StageProps } from "./types";

export function DiagnosticStage({ module, progress, update, track, onComplete }: StageProps) {
  const items = module.diagnostic.items;
  const answers = progress.diagnostic?.answers ?? {};
  const answeredCount = items.filter((i) => i.id in answers).length;
  const [started, setStarted] = useState(answeredCount > 0);

  const done = progress.diagnostic?.weak !== undefined && answeredCount === items.length;
  const current = items.find((i) => !(i.id in answers));

  if (done) {
    const weak = progress.diagnostic?.weak ?? [];
    const strong = module.prerequisites.filter((p) => !weak.includes(p.id));
    return (
      <div className="stack appear">
        <p className="eyebrow">Diagnóstico listo</p>
        <h2>{strong.length >= module.prerequisites.length - 1 ? "Tienes buenas bases." : "Ya sabemos desde dónde partir."}</h2>
        {strong.length > 0 ? (
          <div className="card stack-sm">
            <span className="chip chip-teal">Lo que ya dominas</span>
            <ul className="stack-sm" style={{ paddingLeft: 20 }}>
              {strong.map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {weak.length > 0 ? (
          <div className="card stack-sm">
            <span className="chip chip-amber">Lo repasaremos en el camino</span>
            <ul className="stack-sm" style={{ paddingLeft: 20 }}>
              {module.prerequisites
                .filter((p) => weak.includes(p.id))
                .map((p) => (
                  <li key={p.id}>{p.name}</li>
                ))}
            </ul>
            <p className="small muted">No hace falta saberlo todo antes de empezar: te daremos un repaso justo cuando lo necesites.</p>
          </div>
        ) : null}
        <button className="btn btn-primary btn-block" type="button" onClick={onComplete}>
          Empezar el módulo
        </button>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="stack appear">
        <p className="eyebrow">Antes de empezar</p>
        <h2>6 preguntas rápidas</h2>
        <p className="muted">{module.diagnostic.intro}</p>
        <button className="btn btn-primary btn-block" type="button" onClick={() => setStarted(true)}>
          Vamos
        </button>
      </div>
    );
  }

  if (!current) return null;
  const index = items.indexOf(current);

  return (
    <div className="stack">
      <div className="spread">
        <p className="eyebrow">Diagnóstico</p>
        <span className="tiny muted">
          {index + 1} de {items.length}
        </span>
      </div>
      <ItemCard
        key={current.id}
        item={current}
        mode="diagnostic"
        onEvent={(e) => {
          if (e.type === "answer") track("answer", { itemId: current.id, result: e.result, attempt: 1 });
        }}
        onDone={(r) => {
          const nextAnswers = { ...answers, [current.id]: r.solved };
          const complete = items.every((i) => i.id in nextAnswers);
          update((p) => ({
            ...p,
            diagnostic: {
              answers: nextAnswers,
              ...(complete ? { weak: evaluateDiagnostic(module, nextAnswers).weak } : {}),
            },
          }));
        }}
      />
    </div>
  );
}
