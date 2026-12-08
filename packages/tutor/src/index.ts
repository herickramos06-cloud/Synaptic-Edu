import { ClaudeTutor, type TutorEffort } from "./claude";
import { MockTutor } from "./mock";
import { detectRisk, SAFE_RESPONSE } from "./safety";
import { LIMITS, type TutorContext, type TutorMessage, type TutorProvider } from "./types";

export * from "./types";
export { buildContextMessage, SYSTEM_PROMPT } from "./prompt";
export { detectRisk, SAFE_RESPONSE } from "./safety";
export { MockTutor } from "./mock";
export { ClaudeTutor, DEFAULT_MODEL, REFUSAL_FALLBACK, toApiMessages } from "./claude";

export interface TutorEnv {
  ANTHROPIC_API_KEY?: string;
  TUTOR_MODEL?: string;
  TUTOR_EFFORT?: string;
  /** "simulado" fuerza el tutor simulado aunque haya clave. */
  TUTOR_PROVIDER?: string;
}

/** Elige el proveedor: Claude si hay clave de API, si no el simulado. */
export function createTutor(env: TutorEnv): TutorProvider {
  if (env.TUTOR_PROVIDER === "simulado" || !env.ANTHROPIC_API_KEY) return new MockTutor(25);
  const effort = (["low", "medium", "high"] as const).find((e) => e === env.TUTOR_EFFORT);
  return new ClaudeTutor({
    ...(env.TUTOR_MODEL ? { model: env.TUTOR_MODEL } : {}),
    ...(effort ? { effort: effort as TutorEffort } : {}),
  });
}

/** Recorta la conversación a los límites del servidor. */
export function sanitizeHistory(history: TutorMessage[]): TutorMessage[] {
  return history
    .filter((m) => (m.role === "student" || m.role === "tutor") && typeof m.text === "string")
    .slice(-LIMITS.maxHistoryMessages)
    .map((m) => ({ role: m.role, text: m.text.slice(0, LIMITS.maxMessageChars) }));
}

/**
 * Punto de entrada único: aplica la salvaguarda de riesgo y los límites, y delega en el
 * proveedor. Las pantallas siempre deben pasar por aquí.
 */
export async function* tutorReply(
  provider: TutorProvider,
  context: TutorContext,
  history: TutorMessage[],
): AsyncIterable<string> {
  const clean = sanitizeHistory(history);
  const lastStudent = [...clean].reverse().find((m) => m.role === "student");
  if (lastStudent && detectRisk(lastStudent.text)) {
    yield SAFE_RESPONSE;
    return;
  }
  yield* provider.reply(context, clean);
}
