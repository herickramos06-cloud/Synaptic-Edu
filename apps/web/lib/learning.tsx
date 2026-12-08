"use client";

import { getModule } from "@repo/content";
import {
  createProgress,
  type EventData,
  type EventType,
  type LearningEvent,
  type ModuleProgress,
  type Stage,
} from "@repo/engine";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { makeId } from "./ids";

/**
 * Estado del estudiante en este dispositivo. Todo vive en localStorage: no hay cuentas ni
 * servidor de datos en el prototipo (ver docs/arquitectura.md, ADR-005).
 */

const KEYS = {
  session: "edu.session.v1",
  progress: "edu.progress.v1",
  events: "edu.events.v1",
  offset: "edu.timeOffset.v1",
} as const;

const MAX_EVENTS = 5000;

interface Session {
  id: string;
  startedAt: string;
}

interface Stored {
  session: Session;
  progress: Record<string, ModuleProgress>;
  events: LearningEvent[];
  timeOffsetMs: number;
}

interface LearningApi {
  ready: boolean;
  session: Session;
  events: LearningEvent[];
  timeOffsetMs: number;
  /** Progreso de un módulo (se crea si no existe). */
  progressOf(moduleId: string): ModuleProgress;
  updateProgress(moduleId: string, fn: (p: ModuleProgress) => ModuleProgress): void;
  log(moduleId: string, stage: Stage | null, type: EventType, data?: EventData): void;
  /** Hora actual del estudiante (incluye el adelanto de tiempo del facilitador). */
  now(): Date;
  advanceTime(days: number): void;
  resetTime(): void;
  /** Borra todo y empieza una sesión anónima nueva. */
  resetSession(): void;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function freshSession(): Session {
  return { id: makeId(), startedAt: new Date().toISOString() };
}

function freshProgress(moduleId: string, sessionId: string, offset: number): ModuleProgress {
  const module = getModule(moduleId);
  if (!module) throw new Error(`Módulo desconocido: ${moduleId}`);
  return createProgress(module, sessionId, new Date(Date.now() + offset));
}

const LearningContext = createContext<LearningApi | null>(null);

export function LearningProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Stored>(() => ({
    session: { id: "", startedAt: "" },
    progress: {},
    events: [],
    timeOffsetMs: 0,
  }));

  // Cargar desde el dispositivo (solo en el navegador).
  useEffect(() => {
    const session = read<Session | null>(KEYS.session, null) ?? freshSession();
    setState({
      session,
      progress: read(KEYS.progress, {}),
      events: read(KEYS.events, []),
      timeOffsetMs: read(KEYS.offset, 0),
    });
    setReady(true);
  }, []);

  // Guardar cada cambio.
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEYS.session, JSON.stringify(state.session));
      localStorage.setItem(KEYS.progress, JSON.stringify(state.progress));
      localStorage.setItem(KEYS.events, JSON.stringify(state.events));
      localStorage.setItem(KEYS.offset, JSON.stringify(state.timeOffsetMs));
    } catch {
      // Almacenamiento lleno o bloqueado: el prototipo sigue funcionando en memoria.
    }
  }, [ready, state]);

  const progressOf = useCallback(
    (moduleId: string) =>
      state.progress[moduleId] ?? freshProgress(moduleId, state.session.id, state.timeOffsetMs),
    [state.progress, state.session.id, state.timeOffsetMs],
  );

  const updateProgress = useCallback((moduleId: string, fn: (p: ModuleProgress) => ModuleProgress) => {
    setState((prev) => {
      const current = prev.progress[moduleId] ?? freshProgress(moduleId, prev.session.id, prev.timeOffsetMs);
      return { ...prev, progress: { ...prev.progress, [moduleId]: fn(current) } };
    });
  }, []);

  const log = useCallback((moduleId: string, stage: Stage | null, type: EventType, data?: EventData) => {
    setState((prev) => {
      const event: LearningEvent = {
        id: makeId(),
        sessionId: prev.session.id,
        moduleId,
        at: new Date().toISOString(),
        stage,
        type,
        ...(data ? { data } : {}),
      };
      const events = [...prev.events, event];
      return { ...prev, events: events.length > MAX_EVENTS ? events.slice(-MAX_EVENTS) : events };
    });
  }, []);

  const now = useCallback(() => new Date(Date.now() + state.timeOffsetMs), [state.timeOffsetMs]);

  const advanceTime = useCallback((days: number) => {
    setState((prev) => ({ ...prev, timeOffsetMs: prev.timeOffsetMs + days * 24 * 60 * 60 * 1000 }));
  }, []);

  const resetTime = useCallback(() => setState((prev) => ({ ...prev, timeOffsetMs: 0 })), []);

  const resetSession = useCallback(() => {
    setState({ session: freshSession(), progress: {}, events: [], timeOffsetMs: 0 });
  }, []);

  const api = useMemo<LearningApi>(
    () => ({
      ready,
      session: state.session,
      events: state.events,
      timeOffsetMs: state.timeOffsetMs,
      progressOf,
      updateProgress,
      log,
      now,
      advanceTime,
      resetTime,
      resetSession,
    }),
    [ready, state.session, state.events, state.timeOffsetMs, progressOf, updateProgress, log, now, advanceTime, resetTime, resetSession],
  );

  return <LearningContext.Provider value={api}>{children}</LearningContext.Provider>;
}

export function useLearning(): LearningApi {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning debe usarse dentro de <LearningProvider>");
  return ctx;
}

/** Atajos ligados a un módulo y una etapa. */
export function useModuleLearning(moduleId: string, stage: Stage | null) {
  const api = useLearning();
  const { log, updateProgress, progressOf } = api;
  return {
    ...api,
    progress: progressOf(moduleId),
    update: useCallback((fn: (p: ModuleProgress) => ModuleProgress) => updateProgress(moduleId, fn), [moduleId, updateProgress]),
    track: useCallback(
      (type: EventType, data?: EventData) => log(moduleId, stage, type, data),
      [log, moduleId, stage],
    ),
  };
}
