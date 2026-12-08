import Anthropic from "@anthropic-ai/sdk";
import { buildContextMessage, SYSTEM_PROMPT } from "./prompt";
import type { TutorContext, TutorMessage, TutorProvider } from "./types";

export const DEFAULT_MODEL = "claude-opus-5-5";

export type TutorEffort = "low" | "medium" | "high";

export interface ClaudeTutorOptions {
  model?: string;
  /**
   * Profundidad de razonamiento. Por defecto "low": el tutor conversa en mensajes cortos y la
   * latencia importa más que la profundidad. Subir a "medium" si las preguntas pierden calidad.
   */
  effort?: TutorEffort;
  /** Cliente inyectable (para tests). Por defecto, uno que lee la clave del entorno. */
  client?: Anthropic;
}

/** Respuesta si el modelo declina responder (stop_reason "refusal" en toda la cadena). */
export const REFUSAL_FALLBACK =
  "Mejor volvamos al ejercicio. ¿Qué parte del enunciado te genera más dudas?";

/**
 * Convierte la conversación al formato de la API.
 *
 * El contexto de la llamada va en el primer mensaje de usuario (no en `system`), para que las
 * instrucciones del sistema queden idénticas en cada llamada y se puedan cachear. Los mensajes
 * consecutivos del mismo rol están permitidos: la API los une.
 */
export function toApiMessages(context: TutorContext, history: TutorMessage[]): Anthropic.Beta.BetaMessageParam[] {
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: buildContextMessage(context) }];
  for (const m of history) {
    messages.push({ role: m.role === "student" ? "user" : "assistant", content: m.text });
  }
  // La API espera que la conversación termine con un mensaje del usuario.
  if (messages[messages.length - 1]!.role === "assistant") {
    messages.push({ role: "user", content: "(El estudiante sigue leyendo. Continúa brevemente.)" });
  }
  return messages;
}

export class ClaudeTutor implements TutorProvider {
  readonly name = "claude" as const;
  private readonly client: Anthropic;
  private readonly model: string;
  private readonly effort: TutorEffort;

  constructor(options: ClaudeTutorOptions = {}) {
    this.client = options.client ?? new Anthropic();
    this.model = options.model ?? DEFAULT_MODEL;
    this.effort = options.effort ?? "low";
  }

  async *reply(context: TutorContext, history: TutorMessage[]): AsyncIterable<string> {
    const stream = this.client.beta.messages.stream({
      model: this.model,
      // Respuestas cortas a propósito; el margen cubre el razonamiento adaptativo.
      max_tokens: 8000,
      thinking: { type: "adaptive" },
      output_config: { effort: this.effort },
      // Si el modelo declina, la API reintenta con un modelo de respaldo en la misma llamada.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: toApiMessages(context, history),
    });

    let produced = false;
    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        produced = true;
        yield event.delta.text;
      }
    }
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal" && !produced) yield REFUSAL_FALLBACK;
  }
}
