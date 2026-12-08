"use client";

import { algebraM1 as module } from "@repo/content";
import { dueReviews, nextReview, pickReviewItems } from "@repo/engine";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemCard } from "../../components/ItemCard";
import { formatDay } from "../../components/stages/SpacingStage";
import { useModuleLearning } from "../../lib/learning";

export default function ReviewPage() {
  const { ready, progress, update, track, now } = useModuleLearning(module.id, "espaciado");
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const slot = ready ? dueReviews(progress.reviews, now())[0] : undefined;
  const records = progress.verification.records;

  // Los ejercicios de cada repaso se eligen una sola vez y se guardan en el turno.
  useEffect(() => {
    if (!slot || slot.itemIds) return;
    const previous = progress.reviews.filter((r) => r.index < slot.index).flatMap((r) => r.itemIds ?? []);
    const ids = pickReviewItems(module, records, module.spacing.itemsPerReview, previous).map((i) => i.id);
    update((p) => ({
      ...p,
      reviews: p.reviews.map((r) => (r.index === slot.index && !r.itemIds ? { ...r, itemIds: ids } : r)),
    }));
  }, [slot, progress.reviews, records, update]);

  if (!ready) {
    return (
      <main className="page">
        <p className="muted">Cargando…</p>
      </main>
    );
  }

  const upcoming = nextReview(progress.reviews);

  if (finished) {
    return (
      <main className="page stack appear">
        <div className="card card-success stack pop">
          <span className="chip chip-teal">Repaso hecho</span>
          <h2>
            {correct} de {module.spacing.itemsPerReview} a la primera.
          </h2>
          <p className="muted">
            Cada repaso hace que el recuerdo dure más. {upcoming ? `El próximo es el ${formatDay(upcoming.dueAt)}.` : "Terminaste todos tus repasos de este módulo."}
          </p>
        </div>
        <Link href="/" className="btn btn-primary btn-block">
          Volver al inicio
        </Link>
      </main>
    );
  }

  if (!slot) {
    return (
      <main className="page stack">
        <Link href="/" className="btn btn-quiet btn-sm" style={{ alignSelf: "flex-start" }}>
          ← Inicio
        </Link>
        <h2>No tienes repasos pendientes.</h2>
        <p className="muted">
          {upcoming
            ? `Tu próximo repaso es el ${formatDay(upcoming.dueAt)}.`
            : "Cuando termines un módulo, aquí aparecerán tus repasos."}
        </p>
      </main>
    );
  }

  if (!slot.itemIds) {
    return (
      <main className="page">
        <p className="muted">Preparando tu repaso…</p>
      </main>
    );
  }
  const items = slot.itemIds
    .map((id) => module.verification.items.find((i) => i.id === id))
    .filter((i) => i !== undefined);

  const item = items[index];
  if (!item) return null;

  return (
    <main className="page stack">
      <div className="spread">
        <Link href="/" className="btn btn-quiet btn-sm">
          ← Inicio
        </Link>
        <span className="tiny muted">
          Repaso {slot.index + 1} · {index + 1} de {items.length}
        </span>
      </div>
      <ItemCard
        key={`${slot.index}-${item.id}`}
        item={item}
        mode="practice"
        maxTries={2}
        onEvent={(e) => {
          if (e.type === "answer") track("answer", { itemId: item.id, result: e.result, attempt: e.attempt, review: slot.index });
          else if (e.type === "hint") track("hint", { itemId: item.id, review: slot.index });
        }}
        onDone={(r) => {
          const nextCorrect = correct + (r.solved && r.errors === 0 && !r.hinted ? 1 : 0);
          setCorrect(nextCorrect);
          if (index + 1 < items.length) {
            setIndex(index + 1);
            return;
          }
          const doneAt = now().toISOString();
          update((p) => ({
            ...p,
            reviews: p.reviews.map((x) => (x.index === slot.index ? { ...x, doneAt, correct: nextCorrect } : x)),
          }));
          track("review-done", { review: slot.index, correct: nextCorrect, total: items.length });
          setFinished(true);
        }}
      />
    </main>
  );
}
