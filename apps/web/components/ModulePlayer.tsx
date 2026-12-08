"use client";

import { getModule } from "@repo/content";
import {
  completeStage,
  masteryStatus,
  nextReview,
  progressPercent,
  STAGE_LABELS,
  STAGES,
  type Stage,
} from "@repo/engine";
import Link from "next/link";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useModuleLearning } from "../lib/learning";
import { MathText } from "./MathText";
import { ActivationStage } from "./stages/ActivationStage";
import { ConnectionStage } from "./stages/ConnectionStage";
import { DiagnosticStage } from "./stages/DiagnosticStage";
import { ExpositionStage } from "./stages/ExpositionStage";
import { ProjectStage } from "./stages/ProjectStage";
import { formatDay, SpacingStage } from "./stages/SpacingStage";
import { VerificationStage } from "./stages/VerificationStage";
import type { StageProps } from "./stages/types";

const STAGE_COMPONENTS: Record<Stage, (p: StageProps) => ReactNode> = {
  diagnostico: DiagnosticStage,
  activacion: ActivationStage,
  exposicion: ExpositionStage,
  verificacion: VerificationStage,
  conexion: ConnectionStage,
  espaciado: SpacingStage,
  proyecto: ProjectStage,
};

function Stepper({ current, completed }: { current: Stage | "completado"; completed: Stage[] }) {
  const idx = current === "completado" ? STAGES.length : STAGES.indexOf(current);
  return (
    <div className="stack-sm">
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${STAGES.length}, 1fr)`, gap: 4 }} aria-hidden>
        {STAGES.map((s, k) => (
          <span
            key={s}
            style={{
              height: 5,
              borderRadius: 99,
              background: completed.includes(s) ? "var(--teal)" : k === idx ? "var(--violet)" : "rgba(255,255,255,0.1)",
              transition: "background 0.3s",
            }}
          />
        ))}
      </div>
      <span className="tiny muted">
        {current === "completado" ? "Módulo completo" : `Etapa ${idx + 1} de ${STAGES.length} · ${STAGE_LABELS[current]}`}
      </span>
    </div>
  );
}

export function ModulePlayer({ moduleId }: { moduleId: string }) {
  const module = getModule(moduleId);
  const learning = useModuleLearning(moduleId, null);
  const current = learning.progress.stage;
  const stageForEvents: Stage | null = current === "completado" ? null : current;
  const { log, ready, update, now } = learning;

  const track = useCallback<StageProps["track"]>(
    (type, data) => log(moduleId, stageForEvents, type, data),
    [log, moduleId, stageForEvents],
  );

  // Registrar entrada a cada etapa (una vez por cambio de etapa).
  const lastEntered = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || lastEntered.current === current) return;
    lastEntered.current = current;
    if (current !== "completado") track("stage-enter");
  }, [ready, current, track]);

  const onComplete = useCallback(() => {
    if (current === "completado") return;
    track("stage-exit");
    update((p) => completeStage(p, current, now()));
    window.scrollTo({ top: 0 });
  }, [current, now, track, update]);

  if (!module) return <main className="page">Módulo no encontrado.</main>;
  if (!ready) {
    return (
      <main className="page">
        <p className="muted">Cargando…</p>
      </main>
    );
  }

  const progress = learning.progress;
  const Current = current === "completado" ? null : STAGE_COMPONENTS[current];

  return (
    <main className="page stack-lg">
      <header className="stack">
        <div className="spread">
          <Link href="/" className="btn btn-quiet btn-sm" aria-label="Volver al inicio">
            ← Inicio
          </Link>
          <span className="tiny muted">
            {module.discipline} · M{module.number}
          </span>
        </div>
        <Stepper current={current} completed={progress.completedStages} />
      </header>

      {Current ? (
        <Current
          key={current}
          module={module}
          progress={progress}
          update={update}
          track={track}
          now={now}
          onComplete={onComplete}
        />
      ) : (
        <CompletedView moduleId={moduleId} />
      )}
    </main>
  );
}

function CompletedView({ moduleId }: { moduleId: string }) {
  const module = getModule(moduleId)!;
  const { progress } = useModuleLearning(moduleId, null);
  const status = masteryStatus(module, progress.verification.records);
  const understood = Object.values(progress.connections.answered).filter(Boolean).length;
  const review = nextReview(progress.reviews);
  return (
    <div className="stack appear">
      <div className="card card-success stack pop">
        <span className="chip chip-teal">M{module.number} completo · {progressPercent(progress)} %</span>
        <h1>Le pusiste nombre a lo desconocido.</h1>
        <p className="muted">{module.title}</p>
      </div>
      <div className="stack-sm">
        <div className="card-inset spread">
          <span>Dominio</span>
          <strong>{status.achieved ? "Alcanzado" : "En repaso"}</strong>
        </div>
        <div className="card-inset spread">
          <span>Conexiones descubiertas</span>
          <strong>
            {understood} de {module.connections.length}
          </strong>
        </div>
        <div className="card-inset spread">
          <span>Tu fórmula</span>
          <strong>{progress.project ? <MathText expr={progress.project.expression} /> : "—"}</strong>
        </div>
        {review ? (
          <div className="card-inset spread">
            <span style={{ flex: "none" }}>Próximo repaso</span>
            <strong style={{ textAlign: "right" }}>{formatDay(review.dueAt)}</strong>
          </div>
        ) : null}
      </div>
      <p className="muted">
        En M2 vas a aprender a encontrar el valor de la letra sin probar números: como en el deslizador, pero con un
        método que funciona siempre.
      </p>
      <Link href="/" className="btn btn-primary btn-block">
        Volver al inicio
      </Link>
    </div>
  );
}
