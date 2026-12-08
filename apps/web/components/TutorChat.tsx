"use client";

import type { TutorMessage } from "@repo/tutor";
import { useCallback, useEffect, useRef, useState } from "react";
import { streamTutor, TUTOR_UNAVAILABLE } from "../lib/tutor-client";
import type { TutorRequestBase } from "../lib/tutor-request";

/**
 * Conversación con el tutor socrático.
 *  - `opening`: primer mensaje del tutor que se muestra sin llamar al servidor.
 *  - `autoStart`: el tutor habla primero (pide la primera respuesta al servidor).
 *  - `maxExchanges`: cuántos mensajes puede enviar el estudiante.
 */
export function TutorChat({
  request,
  opening,
  autoStart = false,
  maxExchanges = 3,
  onMessage,
  title = "Tutor",
}: {
  request: TutorRequestBase;
  opening?: string;
  autoStart?: boolean;
  maxExchanges?: number;
  onMessage?: (role: "student" | "tutor", text: string) => void;
  title?: string;
}) {
  const [messages, setMessages] = useState<TutorMessage[]>(opening ? [{ role: "tutor", text: opening }] : []);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const started = useRef(false);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Refs para que `ask` sea estable aunque el padre pase objetos o funciones nuevos en cada render.
  const requestRef = useRef(request);
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    requestRef.current = request;
    onMessageRef.current = onMessage;
  });

  const studentTurns = messages.filter((m) => m.role === "student").length;
  const exhausted = studentTurns >= maxExchanges;

  const ask = useCallback(
    async (history: TutorMessage[]) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setStreaming("");
      let final = TUTOR_UNAVAILABLE;
      try {
        // El primer mensaje del tutor (si es local) no se envía: el servidor ya lo conoce.
        const sent = opening && history[0]?.role === "tutor" ? history.slice(1) : history;
        final = await streamTutor({ ...requestRef.current, history: sent }, (t) => setStreaming(t), controller.signal);
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
      setStreaming(null);
      setMessages((prev) => [...prev, { role: "tutor", text: final }]);
      onMessageRef.current?.("tutor", final);
    },
    [opening],
  );

  // El tutor abre la conversación. Si el componente se desmonta antes de recibir la respuesta
  // (o React lo monta dos veces en desarrollo), se cancela y se vuelve a pedir al montar.
  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    void ask([]);
    return () => {
      abortRef.current?.abort();
      started.current = false;
    };
  }, [autoStart, ask]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, streaming]);

  const send = () => {
    const text = draft.trim();
    if (!text || streaming !== null || exhausted) return;
    const next: TutorMessage[] = [...messages, { role: "student", text }];
    setMessages(next);
    setDraft("");
    onMessage?.("student", text);
    void ask(next);
  };

  return (
    <section className="card card-accent stack appear" aria-label={title}>
      <div className="row">
        <span className="chip chip-violet">✦ {title}</span>
        <span className="tiny muted">Te guía con preguntas. No te da la respuesta.</span>
      </div>
      <div className="chat" aria-live="polite">
        {messages.map((m, k) => (
          <div key={k} className={`bubble ${m.role === "tutor" ? "bubble-tutor" : "bubble-student"}`}>
            {m.text}
          </div>
        ))}
        {streaming !== null ? (
          <div className="bubble bubble-tutor typing">{streaming || "Pensando"}</div>
        ) : null}
        <div ref={endRef} />
      </div>
      {exhausted ? (
        <p className="small muted">Sigue con el ejercicio cuando quieras.</p>
      ) : (
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            className="field field-text"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 500))}
            placeholder="Escribe aquí…"
            aria-label="Mensaje para el tutor"
            disabled={streaming !== null}
            autoComplete="off"
          />
          <button className="btn btn-primary" type="submit" disabled={!draft.trim() || streaming !== null}>
            Enviar
          </button>
        </form>
      )}
    </section>
  );
}
