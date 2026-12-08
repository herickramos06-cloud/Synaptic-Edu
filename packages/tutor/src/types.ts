/** Para qué se llama al tutor. Cambia el tono y lo que se espera de él. */
export type TutorPurpose =
  /** Conversación después del reto de activación: «¿cómo lo pensaste?». */
  | "activation"
  /** El estudiante se equivocó dos veces seguidas o pidió ayuda en un ejercicio. */
  | "verification-help"
  /** Comentario sobre la fórmula del proyecto final. */
  | "project-feedback";

export interface TutorItemContext {
  prompt: string;
  context?: string;
  /** Respuesta correcta: el tutor la conoce para guiar, pero nunca la dice. */
  answer: string;
  hint?: string;
  studentAnswers: string[];
  misconception?: { id: string; name: string; description: string };
}

export interface TutorProjectContext {
  situation: string;
  variable: string;
  meaning: string;
  expression: string;
  values: { input: number; output: number }[];
}

export interface TutorContext {
  purpose: TutorPurpose;
  moduleTitle: string;
  conceptName?: string;
  /** Primer mensaje del tutor que ya mostró la interfaz, si lo hubo. */
  opening?: string;
  item?: TutorItemContext;
  project?: TutorProjectContext;
}

export interface TutorMessage {
  role: "student" | "tutor";
  text: string;
}

export interface TutorProvider {
  readonly name: "claude" | "simulado";
  /** Devuelve la respuesta del tutor en fragmentos de texto (para mostrarla mientras llega). */
  reply(context: TutorContext, history: TutorMessage[]): AsyncIterable<string>;
}

/** Límites que aplica el servidor antes de llamar a cualquier proveedor. */
export const LIMITS = {
  maxMessageChars: 600,
  maxHistoryMessages: 12,
} as const;
