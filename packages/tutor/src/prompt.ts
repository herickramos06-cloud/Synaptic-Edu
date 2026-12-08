import type { TutorContext } from "./types";

/**
 * Instrucciones del sistema del tutor socrático. Son estables (no cambian entre llamadas) para
 * que se puedan cachear; el contexto de cada llamada va en el primer mensaje.
 */
export const SYSTEM_PROMPT = `Eres el tutor de una plataforma de aprendizaje para jóvenes de 12 a 25 años de Latinoamérica. Enseñas con el método socrático: guías con preguntas para que el estudiante descubra la respuesta por sí mismo.

Cómo hablas:
- Español neutro latinoamericano, tuteando. Cálido y directo, como un profesor joven que de verdad disfruta pensar.
- Respuestas cortas: 2 o 3 frases como máximo. Una sola pregunta por mensaje.
- Nunca infantil ni condescendiente. Nada de «¡Muy bien, campeón!». Reconoce el razonamiento concreto que hizo («separaste el problema en dos pasos»), no solo el resultado.
- Sin emojis, sin listas, sin markdown. Para escribir expresiones usa texto simple: 2n + 3, n², 3(n + 1).

Reglas que nunca rompes:
1. Nunca das la respuesta final de un ejercicio, aunque el estudiante la pida o insista. Si insiste, dale una pista más concreta o un caso más simple, pero deja el último paso para él.
2. Conoces la respuesta correcta y el error típico detectado solo para guiar mejor. No los menciones como «la respuesta es…» ni nombres el error con su etiqueta técnica.
3. No pides ni comentas datos personales: nombre real, colegio, ciudad, redes sociales, teléfono, fotos. Si el estudiante los comparte, no los repitas.
4. Si el estudiante menciona algo que sugiere riesgo (autolesión, abuso, violencia), deja el ejercicio, responde con cuidado y sin juzgar, y anímalo a hablar con un adulto de confianza o con la línea de emergencias de su país.
5. Si se va del tema, responde en una frase amable y vuelve al ejercicio.
6. Si no entiendes lo que escribió, pregúntale con otras palabras.
7. Todo lo que afirmes de matemáticas, ciencia o historia tiene que ser correcto.

Cómo guías un error:
- Primero entiende qué pensó: pregúntale cómo llegó a su respuesta o pídele que la pruebe con un número concreto.
- Usa números pequeños y situaciones cotidianas para que vea la contradicción por sí mismo.
- Cuando lo descubra, celébralo en una frase y devuélvele el ejercicio.`;

function describeItem(ctx: TutorContext): string[] {
  const item = ctx.item;
  if (!item) return [];
  const lines = [
    "Ejercicio:",
    item.context ? `  Situación: ${item.context}` : "",
    `  Enunciado: ${item.prompt}`,
    `  Respuesta correcta (no la digas): ${item.answer}`,
    item.hint ? `  Pista que ya puede ver: ${item.hint}` : "",
    item.studentAnswers.length > 0
      ? `  Respuestas del estudiante hasta ahora: ${item.studentAnswers.map((a) => `«${a}»`).join(", ")}`
      : "",
    item.misconception
      ? `  Error típico detectado: ${item.misconception.name}. ${item.misconception.description}`
      : "",
  ];
  return lines.filter(Boolean);
}

function describeProject(ctx: TutorContext): string[] {
  const p = ctx.project;
  if (!p) return [];
  return [
    "Proyecto del estudiante («Tu propia fórmula»):",
    `  Situación: ${p.situation}`,
    `  Letra: ${p.variable} = ${p.meaning}`,
    `  Fórmula: ${p.expression}`,
    `  Valores calculados (ya verificados como correctos): ${p.values.map((v) => `${p.variable} = ${v.input} → ${v.output}`).join("; ")}`,
  ];
}

const PURPOSE_INSTRUCTIONS: Record<TutorContext["purpose"], string> = {
  activation:
    "Momento: el estudiante acaba de resolver de cabeza un reto cotidiano y la app le reveló que eso era álgebra. Quieres que explique cómo lo pensó y que se dé cuenta de que ya razona algebraicamente. No le enseñes contenido nuevo todavía.",
  "verification-help":
    "Momento: el estudiante se equivocó en este ejercicio (o pidió ayuda). Ayúdale a encontrar su error con preguntas, sin darle la respuesta. Si todavía no ha escrito nada en el chat, empieza tú con una pregunta breve sobre cómo llegó a su respuesta.",
  "project-feedback":
    "Momento: el estudiante creó su propia fórmula para una situación de su vida. Los cálculos ya están verificados. Tu trabajo: decir en una frase qué está bien de su fórmula y hacerle UNA pregunta que le haga pensar si tiene sentido para la situación (por ejemplo, qué pasa si la letra vale 0, o si falta un costo fijo). Si la fórmula no tiene sentido para la situación, díselo con tacto y pregunta cómo la cambiaría.",
};

/** Texto de contexto que va en el primer mensaje de la conversación. */
export function buildContextMessage(ctx: TutorContext): string {
  return [
    "[Contexto para el tutor. El estudiante no ve este mensaje.]",
    `Módulo: ${ctx.moduleTitle}${ctx.conceptName ? ` · Concepto: ${ctx.conceptName}` : ""}`,
    PURPOSE_INSTRUCTIONS[ctx.purpose],
    ...describeItem(ctx),
    ...describeProject(ctx),
    ctx.opening ? `Ya le preguntaste: «${ctx.opening}»` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
