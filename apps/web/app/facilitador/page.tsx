"use client";

import { algebraM1 as module } from "@repo/content";
import { masteryStatus, progressPercent, STAGE_LABELS, summarizeSession } from "@repo/engine";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLearning } from "../../lib/learning";

function minutes(ms: number): string {
  if (ms < 60_000) return `${Math.round(ms / 1000)} s`;
  return `${(ms / 60_000).toFixed(1).replace(".", ",")} min`;
}

function time(iso: string): string {
  return new Date(iso).toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

const EVENT_LABELS: Record<string, string> = {
  "session-start": "Inicio de sesión",
  "stage-enter": "Entra a la etapa",
  "stage-exit": "Termina la etapa",
  answer: "Respuesta",
  hint: "Pide pista",
  "tutor-message": "Chat con tutor",
  misconception: "Error típico",
  "connection-understood": "Conexión entendida ✦",
  interaction: "Interacción",
  "review-scheduled": "Repasos programados",
  "review-done": "Repaso hecho",
  "project-submitted": "Proyecto enviado",
  "mastery-paused": "Pausa de dominio",
  "mastery-achieved": "Dominio alcanzado ✓",
};

function describe(data: Record<string, unknown> | undefined): string {
  if (!data) return "";
  return Object.entries(data)
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join(" · ");
}

export default function FacilitatorPage() {
  const { ready, events, session, progressOf, resetSession, advanceTime, resetTime, timeOffsetMs } = useLearning();
  const [provider, setProvider] = useState<string>("…");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    fetch("/api/tutor")
      .then((r) => r.json())
      .then((d: { provider: string }) => setProvider(d.provider))
      .catch(() => setProvider("sin conexión"));
  }, []);

  if (!ready) {
    return (
      <main className="page">
        <p className="muted">Cargando…</p>
      </main>
    );
  }

  const progress = progressOf(module.id);
  const summary = summarizeSession(events);
  const mastery = masteryStatus(module, progress.verification.records);
  const misconceptionName = (id: string) => module.misconceptions.find((m) => m.id === id)?.name ?? id;

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), session, progress, summary, events }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sesion-${session.id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="page stack-lg" style={{ maxWidth: 900 }}>
      <header className="stack-sm">
        <Link href="/" className="btn btn-quiet btn-sm" style={{ alignSelf: "flex-start" }}>
          ← Inicio
        </Link>
        <span className="eyebrow">Vista del facilitador</span>
        <h1>Sesión {session.id.slice(0, 8)}</h1>
        <p className="small muted">
          Todo lo que ves está guardado solo en este dispositivo. Exporta antes de empezar una sesión nueva. Usa
          códigos (P1, P2…), nunca nombres.
        </p>
      </header>

      <section className="row-wrap">
        <button className="btn btn-primary" type="button" onClick={exportData}>
          Exportar (JSON)
        </button>
        {confirmReset ? (
          <>
            <button
              className="btn btn-ghost"
              style={{ borderColor: "var(--coral)" }}
              type="button"
              onClick={() => {
                resetSession();
                setConfirmReset(false);
              }}
            >
              Sí, borrar todo y empezar
            </button>
            <button className="btn btn-quiet" type="button" onClick={() => setConfirmReset(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button className="btn btn-ghost" type="button" onClick={() => setConfirmReset(true)}>
            Nueva sesión
          </button>
        )}
      </section>

      <section className="stack">
        <h3>Resumen</h3>
        <div className="stage-list">
          <div className="card-inset stack-sm">
            <span className="tiny muted">Progreso</span>
            <strong>
              {progressPercent(progress)} % · {progress.stage === "completado" ? "Completo" : STAGE_LABELS[progress.stage]}
            </strong>
          </div>
          <div className="card-inset stack-sm">
            <span className="tiny muted">Tiempo activo</span>
            <strong>{minutes(summary.activeMs)}</strong>
          </div>
          <div className="card-inset stack-sm">
            <span className="tiny muted">Respuestas correctas</span>
            <strong>
              {summary.correct} de {summary.answers}
            </strong>
          </div>
          <div className="card-inset stack-sm">
            <span className="tiny muted">Pistas pedidas</span>
            <strong>{summary.hints}</strong>
          </div>
          <div className="card-inset stack-sm">
            <span className="tiny muted">Mensajes al tutor</span>
            <strong>{summary.tutorMessages}</strong>
          </div>
          <div className="card-inset stack-sm">
            <span className="tiny muted">Dominio</span>
            <strong>
              {mastery.achieved ? "Alcanzado" : progress.verification.paused ? "Pausa" : `${mastery.points.toLocaleString("es")} pts`}
            </strong>
          </div>
        </div>
        <p className="tiny muted">
          Tutor: <strong>{provider === "claude" ? "Claude (real)" : provider === "simulado" ? "simulado (sin clave de API)" : provider}</strong>
        </p>
      </section>

      <section className="stack">
        <h3>Tiempo por etapa</h3>
        <table className="data-table">
          <thead>
            <tr>
              <th>Etapa</th>
              <th>Tiempo</th>
              <th>Respuestas</th>
              <th>Correctas</th>
              <th>Pistas</th>
            </tr>
          </thead>
          <tbody>
            {summary.stages.map((s) => (
              <tr key={s.stage}>
                <td>{STAGE_LABELS[s.stage]}</td>
                <td>{s.activeMs ? minutes(s.activeMs) : "—"}</td>
                <td>{s.answers || "—"}</td>
                <td>{s.correct || "—"}</td>
                <td>{s.hints || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="stack">
        <h3>Errores típicos detectados</h3>
        {summary.misconceptions.length === 0 ? (
          <p className="small muted">Ninguno todavía.</p>
        ) : (
          <table className="data-table">
            <tbody>
              {summary.misconceptions.map((m) => (
                <tr key={m.id}>
                  <td>{misconceptionName(m.id)}</td>
                  <td className="muted small">{module.misconceptions.find((x) => x.id === m.id)?.example}</td>
                  <td>×{m.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="stack">
        <h3>Posibles atascos (más de 2 min sin actividad)</h3>
        {summary.stuckMoments.length === 0 ? (
          <p className="small muted">Ninguno.</p>
        ) : (
          <ul className="stack-sm" style={{ paddingLeft: 20 }}>
            {summary.stuckMoments.map((s, k) => (
              <li key={k} className="small">
                {time(s.at)} · {s.stage ? STAGE_LABELS[s.stage] : "—"} {s.context ? `· ${s.context}` : ""} · {minutes(s.gapMs)}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="stack">
        <h3>Repaso espaciado (simular el paso del tiempo)</h3>
        <p className="small muted">
          Adelanta el reloj de la app para probar los repasos sin esperar días. Adelanto actual:{" "}
          {Math.round(timeOffsetMs / 86_400_000)} día(s).
        </p>
        <div className="row-wrap">
          {[1, 3, 7].map((d) => (
            <button key={d} className="btn btn-ghost btn-sm" type="button" onClick={() => advanceTime(d)}>
              +{d} día{d > 1 ? "s" : ""}
            </button>
          ))}
          <button className="btn btn-quiet btn-sm" type="button" onClick={resetTime}>
            Volver a hoy
          </button>
          <Link href="/repaso" className="btn btn-quiet btn-sm">
            Ir al repaso →
          </Link>
        </div>
      </section>

      <section className="stack">
        <h3>Línea de tiempo ({events.length} eventos)</h3>
        <div className="timeline">
          {[...events]
            .reverse()
            .slice(0, 300)
            .map((e) => (
              <div key={e.id}>
                <span className="muted">{time(e.at)}</span>
                <span>{e.stage ? STAGE_LABELS[e.stage] : "—"}</span>
                <span>
                  {EVENT_LABELS[e.type] ?? e.type}
                  {e.data ? <span className="muted"> · {describe(e.data)}</span> : null}
                </span>
              </div>
            ))}
        </div>
      </section>
    </main>
  );
}
