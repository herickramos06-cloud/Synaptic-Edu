"use client";

import { ItemCard } from "../ItemCard";
import { MathText } from "../MathText";
import type { StageProps } from "./types";

const DISCIPLINE_ICON: Record<string, string> = {
  Física: "🛰️",
  Química: "💧",
  Historia: "📜",
  Biología: "🧬",
};

export function ConnectionStage({ module, progress, update, track, onComplete }: StageProps) {
  const answered = progress.connections.answered;
  const current = module.connections.find((c) => !(c.id in answered));
  const understood = module.connections.filter((c) => answered[c.id]).length;

  if (!current) {
    return (
      <div className="stack appear">
        <p className="eyebrow">Todo está conectado</p>
        <h2>
          Descubriste {understood} de {module.connections.length} conexiones.
        </h2>
        <div className="stack-sm">
          {module.connections.map((c) => (
            <div key={c.id} className="card-inset spread">
              <span>
                {DISCIPLINE_ICON[c.discipline] ?? "✦"} {c.discipline}: {c.title}
              </span>
              <span className={`chip ${answered[c.id] ? "chip-teal" : ""}`}>{answered[c.id] ? "✓" : "—"}</span>
            </div>
          ))}
        </div>
        <p className="muted">
          La misma idea, una letra que representa un número, aparece en el GPS, en las moléculas y en 3.000 años de
          historia. Las disciplinas no están separadas: describen el mismo universo desde ángulos distintos.
        </p>
        <button className="btn btn-primary btn-block" type="button" onClick={onComplete}>
          Seguir
        </button>
      </div>
    );
  }

  const index = module.connections.indexOf(current);

  return (
    <div className="stack">
      <div className="spread">
        <p className="eyebrow">Conexión {index + 1} de {module.connections.length}</p>
        <span className="chip chip-violet">
          {DISCIPLINE_ICON[current.discipline] ?? "✦"} {current.discipline}
        </span>
      </div>
      <div className="card stack appear" key={current.id}>
        <h2>{current.title}</h2>
        {current.body.map((t, k) => (
          <p key={k} className={k === 0 ? "" : "muted"}>
            {t}
          </p>
        ))}
        {current.formula ? (
          <div className="card-inset" style={{ textAlign: "center" }}>
            <MathText expr={current.formula} raw size="lg" />
          </div>
        ) : null}
      </div>
      <ItemCard
        key={current.check.id}
        item={current.check}
        mode="practice"
        maxTries={2}
        onEvent={(e) => {
          if (e.type === "answer") track("answer", { itemId: current.check.id, result: e.result, attempt: e.attempt });
          else if (e.type === "hint") track("hint", { itemId: current.check.id });
        }}
        onDone={(r) => {
          if (r.solved) track("connection-understood", { connectionId: current.id });
          update((p) => ({
            ...p,
            connections: { answered: { ...p.connections.answered, [current.id]: r.solved } },
          }));
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
