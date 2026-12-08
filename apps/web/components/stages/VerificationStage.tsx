"use client";

import {
  consecutiveErrors,
  MAX_TRIES_PER_ITEM,
  masteryStatus,
  nextVerificationItem,
  outcomeOf,
  type ItemRecord,
} from "@repo/engine";
import { useEffect, useMemo, useRef } from "react";
import type { TutorRequestBase } from "../../lib/tutor-request";
import { ItemCard } from "../ItemCard";
import type { StageProps } from "./types";

function MasteryMeter({ module, records }: Pick<StageProps, "module"> & { records: ItemRecord[] }) {
  const status = masteryStatus(module, records);
  const required = module.verification.mastery.pointsRequired;
  const pct = Math.min(100, (status.points / required) * 100);
  return (
    <div className="card-inset stack-sm">
      <div className="spread">
        <span className="small">Dominio</span>
        <span className="small muted">
          {status.points.toLocaleString("es")} / {required} puntos
        </span>
      </div>
      <div className="progress" aria-hidden>
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="row-wrap">
        {module.concepts.map((c) => {
          const ok = (status.pointsByConcept[c.id] ?? 0) >= 1;
          return (
            <span key={c.id} className={`chip ${ok ? "chip-teal" : ""}`}>
              {ok ? "✓" : "○"} {c.name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function VerificationStage({ module, progress, update, track, onComplete }: StageProps) {
  const records = progress.verification.records;
  const status = masteryStatus(module, records);
  const item = nextVerificationItem(module, records);
  const finished = status.achieved || status.shouldPause || !item;
  const logged = useRef(false);

  useEffect(() => {
    if (!finished || logged.current) return;
    logged.current = true;
    if (status.achieved) track("mastery-achieved", { points: status.points, items: records.length });
    else {
      track("mastery-paused", { points: status.points, items: records.length });
      if (!progress.verification.paused) update((p) => ({ ...p, verification: { ...p.verification, paused: true } }));
    }
  }, [finished, status.achieved, status.points, records.length, track, update, progress.verification.paused]);

  const tutorRequest = useMemo<TutorRequestBase>(
    () => ({ purpose: "verification-help", moduleId: module.id }),
    [module.id],
  );

  if (finished) {
    return (
      <div className="stack appear">
        <MasteryMeter module={module} records={records} />
        {status.achieved ? (
          <div className="card card-success stack pop">
            <span className="chip chip-teal">Dominio alcanzado</span>
            <h2>Lo entendiste de verdad.</h2>
            <p className="muted">
              Comprobaste que sabes qué es una variable, cómo traducir frases a álgebra y cómo calcular su valor.
              Ahora viene lo mejor: ver dónde aparece esto fuera de las matemáticas.
            </p>
          </div>
        ) : (
          <div className="card stack">
            <span className="chip chip-amber">Pausa</span>
            <h2>Hagamos una pausa aquí.</h2>
            <p className="muted">
              Hiciste muchos ejercicios y algunos temas todavía están frescos. No pasa nada: los vamos a repasar en
              los próximos días, que es justo cuando el cerebro mejor fija lo aprendido. Mientras, sigue con las
              conexiones.
            </p>
            {status.missing.length > 0 ? <p className="small muted">Te falta: {status.missing.join(", ")}.</p> : null}
          </div>
        )}
        <button className="btn btn-primary btn-block" type="button" onClick={onComplete}>
          Ver las conexiones
        </button>
      </div>
    );
  }

  const streakBefore = consecutiveErrors(records, 0);
  const threshold = module.verification.mastery.tutorAfterConsecutiveErrors;
  const tutorThreshold = Math.max(1, threshold - streakBefore);
  const concept = module.concepts.find((c) => c.id === item.skill);

  return (
    <div className="stack">
      {records.length === 0 ? <div className="notice notice-info">{module.verification.intro}</div> : null}
      <MasteryMeter module={module} records={records} />
      <div className="spread">
        <p className="eyebrow">{concept?.name ?? "Ejercicio"}</p>
        <span className="tiny muted">Ejercicio {records.length + 1}</span>
      </div>
      <ItemCard
        key={item.id}
        item={item}
        mode="practice"
        maxTries={MAX_TRIES_PER_ITEM}
        tutorThreshold={tutorThreshold}
        tutorRequest={tutorRequest}
        onEvent={(e) => {
          if (e.type === "answer") {
            track("answer", {
              itemId: item.id,
              result: e.result,
              attempt: e.attempt,
              ...(e.misconception ? { misconception: e.misconception } : {}),
            });
            if (e.misconception) track("misconception", { itemId: item.id, misconception: e.misconception });
          } else if (e.type === "hint") track("hint", { itemId: item.id });
          else if (e.type === "tutor-open") track("interaction", { action: "tutor-open", itemId: item.id });
          else track("tutor-message", { itemId: item.id, role: e.role, chars: e.chars });
        }}
        onDone={(r) => {
          const record: ItemRecord = {
            itemId: item.id,
            skill: item.skill,
            type: item.type,
            outcome: outcomeOf(r.solved, r.errors, r.hinted),
            errors: r.errors,
            hinted: r.hinted,
            misconceptions: r.misconceptions,
          };
          update((p) => ({ ...p, verification: { ...p.verification, records: [...p.verification.records, record] } }));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
