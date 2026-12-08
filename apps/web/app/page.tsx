"use client";

import { algebraM1 } from "@repo/content";
import { dueReviews, progressPercent, STAGE_LABELS, STAGES } from "@repo/engine";
import Link from "next/link";
import { BRAND } from "../lib/brand";
import { useLearning } from "../lib/learning";

const STAGE_HINTS: Record<(typeof STAGES)[number], string> = {
  diagnostico: "Vemos desde dónde partes",
  activacion: "Descubres que ya sabías",
  exposicion: "Exploras con interactivos",
  verificacion: "Compruebas que entendiste",
  conexion: "Ves cómo todo se conecta",
  espaciado: "Repasas para no olvidar",
  proyecto: "Creas algo tuyo",
};

export default function Home() {
  const { ready, progressOf, now } = useLearning();
  const progress = ready ? progressOf(algebraM1.id) : null;
  const pct = progress ? progressPercent(progress) : 0;
  const started = progress ? progress.completedStages.length > 0 || progress.diagnostic !== undefined : false;
  const done = progress?.stage === "completado";
  const due = progress ? dueReviews(progress.reviews, now()) : [];

  return (
    <main className="page stack-lg">
      <header className="stack hero-glow" style={{ paddingTop: 24 }}>
        <span className="eyebrow">{BRAND.name}</span>
        <h1 className="display">
          Todo está conectado.
          <br />
          <span style={{ color: "var(--violet-strong)" }}>Ahora lo verás.</span>
        </h1>
        <p className="muted">
          Aprende entendiendo, no memorizando. A tu ritmo, con un tutor que te hace preguntas en vez de darte las
          respuestas.
        </p>
      </header>

      {due.length > 0 ? (
        <Link href="/repaso" className="card card-accent spread appear">
          <span className="stack-sm">
            <span className="chip chip-violet">Repaso pendiente</span>
            <span>
              {algebraM1.spacing.itemsPerReview} preguntas de {algebraM1.discipline} · 2 minutos
            </span>
          </span>
          <span className="btn btn-primary btn-sm">Repasar</span>
        </Link>
      ) : null}

      <section className="card stack">
        <div className="spread">
          <span className="chip chip-violet">
            {algebraM1.discipline} · M{algebraM1.number}
          </span>
          <span className="tiny muted">≈ {algebraM1.estimatedMinutes} min en partes cortas</span>
        </div>
        <h2>{algebraM1.title}</h2>
        <p className="muted">{algebraM1.subtitle}</p>
        {started ? (
          <div className="stack-sm">
            <div className="progress" aria-label={`Progreso ${pct} %`}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <span className="tiny muted">
              {done ? "Completado" : `${pct} % · ahora: ${STAGE_LABELS[progress!.stage as (typeof STAGES)[number]]}`}
            </span>
          </div>
        ) : null}
        <Link href="/m1" className="btn btn-primary btn-block">
          {!ready ? "Cargando…" : done ? "Ver resumen" : started ? "Continuar" : "Empezar"}
        </Link>
      </section>

      <section className="stack">
        <h3>Cómo aprendes aquí</h3>
        <div className="stage-list">
          {STAGES.map((s, k) => (
            <div key={s} className="card-inset stack-sm">
              <span className="tiny muted">{k + 1}</span>
              <strong className="small">{STAGE_LABELS[s]}</strong>
              <span className="tiny muted">{STAGE_HINTS[s]}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="stack-sm tiny muted" style={{ textAlign: "center" }}>
        <span>Prototipo de validación · no guarda datos personales · todo queda en este dispositivo</span>
        <Link href="/facilitador" style={{ textDecoration: "underline" }}>
          Para facilitadores
        </Link>
      </footer>
    </main>
  );
}
