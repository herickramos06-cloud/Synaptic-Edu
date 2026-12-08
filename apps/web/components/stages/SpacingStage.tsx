"use client";

import { schedulerFor } from "@repo/engine";
import { useEffect, useRef } from "react";
import type { StageProps } from "./types";

/** "martes, 8 de diciembre" → "Martes, 8 de diciembre". */
export function formatDay(iso: string): string {
  const text = new Date(iso).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function SpacingStage({ module, progress, update, track, now, onComplete }: StageProps) {
  const reviews = progress.reviews;
  const scheduled = useRef(false);

  useEffect(() => {
    if (reviews.length > 0 || scheduled.current) return;
    scheduled.current = true;
    const slots = schedulerFor(module).schedule(now());
    update((p) => (p.reviews.length > 0 ? p : { ...p, reviews: slots }));
    track("review-scheduled", { count: slots.length });
  }, [module, now, reviews.length, track, update]);

  return (
    <div className="stack appear">
      <p className="eyebrow">Para que no se olvide</p>
      <h2>Tu cerebro olvida. Vamos a ganarle.</h2>
      <p className="muted">
        Lo que aprendes hoy se borra casi todo en pocos días si no lo vuelves a usar. Pero si lo repasas justo cuando
        empieza a olvidarse, cada vez dura más. Por eso tus repasos van separados: 1, 3, 7 y 14 días.
      </p>
      <div className="stack-sm">
        {reviews.map((r, k) => (
          <div key={r.index} className="card-inset spread">
            <span>
              <strong>Repaso {k + 1}</strong>
              <span className="muted"> · {module.spacing.itemsPerReview} preguntas</span>
            </span>
            <span className="small muted">
              {formatDay(r.dueAt)}
            </span>
          </div>
        ))}
      </div>
      <p className="small muted">Cada repaso toma unos 2 minutos. Te lo mostraremos al entrar a la app.</p>
      <button className="btn btn-primary btn-block" type="button" onClick={onComplete} disabled={reviews.length === 0}>
        Entendido
      </button>
    </div>
  );
}
