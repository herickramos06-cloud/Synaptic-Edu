"use client";

import { useMemo } from "react";
import type { TutorRequestBase } from "../../lib/tutor-request";
import { BigFormula, ItemCard } from "../ItemCard";
import { TutorChat } from "../TutorChat";
import type { StageProps } from "./types";

function Battery({ level }: { level: number }) {
  return (
    <div className="row" aria-hidden>
      <div
        style={{
          width: 64,
          height: 30,
          border: "2px solid var(--text-2)",
          borderRadius: 6,
          padding: 3,
          position: "relative",
        }}
      >
        <div
          style={{
            width: `${level}%`,
            height: "100%",
            borderRadius: 3,
            background: "linear-gradient(90deg, var(--teal), #3be8c0)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -7,
            top: 8,
            width: 4,
            height: 10,
            borderRadius: 2,
            background: "var(--text-2)",
          }}
        />
      </div>
      <span className="display" style={{ fontSize: 22 }}>
        {level} %
      </span>
    </div>
  );
}

export function ActivationStage({ module, progress, update, track, onComplete }: StageProps) {
  const { challenge, reveal, tutorOpening, maxExchanges } = module.activation;
  const done = progress.activation !== undefined;
  const request = useMemo<TutorRequestBase>(
    () => ({ purpose: "activation", moduleId: module.id, itemId: challenge.id }),
    [module.id, challenge.id],
  );

  if (!done) {
    return (
      <div className="stack">
        <p className="eyebrow">Un reto para empezar</p>
        <Battery level={80} />
        <ItemCard
          item={challenge}
          mode="practice"
          maxTries={3}
          onEvent={(e) => {
            if (e.type === "answer") {
              track("answer", { itemId: challenge.id, result: e.result, attempt: e.attempt });
            } else if (e.type === "hint") track("hint", { itemId: challenge.id });
          }}
          onDone={(r) =>
            update((p) => ({
              ...p,
              activation: { solved: r.solved, errors: r.errors, hinted: r.hinted, tutorExchanges: 0 },
            }))
          }
          doneLabel="Ver qué acabas de hacer"
        />
      </div>
    );
  }

  return (
    <div className="stack">
      <p className="eyebrow">¿Sabes qué acabas de hacer?</p>
      <BigFormula expr={reveal.expression} />
      {reveal.body.map((t, k) => (
        <p key={k} className={k === reveal.body.length - 1 ? "display" : "muted"} style={k === reveal.body.length - 1 ? { fontSize: 22 } : undefined}>
          {t}
        </p>
      ))}
      <TutorChat
        request={request}
        opening={tutorOpening}
        maxExchanges={maxExchanges}
        onMessage={(role, t) => {
          track("tutor-message", { role, chars: t.length });
          if (role === "student") {
            update((p) => ({
              ...p,
              activation: p.activation ? { ...p.activation, tutorExchanges: p.activation.tutorExchanges + 1 } : p.activation,
            }));
          }
        }}
      />
      <button className="btn btn-primary btn-block" type="button" onClick={onComplete}>
        Seguir
      </button>
    </div>
  );
}
