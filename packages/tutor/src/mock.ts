import type { TutorContext, TutorMessage, TutorProvider } from "./types";

/**
 * Tutor simulado: respuestas guionadas por situación y error típico. Funciona sin clave de API
 * y sin internet, así el prototipo se puede probar en cualquier lado. Respeta las mismas reglas
 * que el tutor real: pregunta en vez de responder y nunca da la respuesta final.
 */

const MISCONCEPTION_QUESTIONS: Record<string, string> = {
  "letra-objeto":
    "Pensemos en la letra. Si m fuera el precio de algo, digamos 2, ¿qué número sería 3m?",
  "letra-ignorada":
    "La letra está ahí por algo. Si n valiera 10, ¿cuánto sería n + 4? ¿Y si valiera 0?",
  yuxtaposicion:
    "Mira el 2x con calma. Si x = 5, ¿qué crees que significa poner el 2 pegado a la x: pegar dígitos o hacer una operación?",
  "multiplicacion-como-suma":
    "Cuando un número va pegado a una letra, ¿qué operación hay escondida entre ellos? Prueba leyendo 3m como «3 veces m».",
  "falta-de-cierre":
    "¿Tiene que dar un solo número una expresión para estar completa? Piensa en «4 más que tu edad»: ¿eso está terminado?",
  "letra-alfabeto":
    "¿Quién decide cuánto vale una letra: el alfabeto o el problema? Piensa en el reto de la batería.",
  "letras-distintas":
    "Si x + y = 10, ¿se te ocurre algún par de números iguales que funcione?",
  "orden-operaciones":
    "Revisa el orden: en 2 · 4 + 3, ¿qué haces primero, la multiplicación o la suma?",
  "orden-literal":
    "Prueba tu expresión con un número fácil, por ejemplo 10. ¿El resultado coincide con lo que dice la frase?",
  "doble-cuadrado":
    "¿Qué es más, el doble de 5 o el cuadrado de 5? ¿Cuál de los dos pide la frase?",
  "parentesis-omitido":
    "¿Qué parte de la frase va junta? Si algo se triplica o se duplica entero, ¿cómo lo agrupas?",
  "operacion-inversa":
    "Para encontrar el número que falta, ¿tienes que hacer la operación del enunciado o deshacerla?",
  "juntar-terminos":
    "Si g = 0, ¿cuánto debería dar? Prueba tu expresión con g = 0 y con g = 1.",
};

const GENERIC_HELP =
  "Vamos por partes. ¿Me cuentas cómo llegaste a tu respuesta? Así vemos juntos dónde se torció.";

const FOLLOW_UPS = [
  "Prueba con un número pequeño, como 2 o 3, y haz la cuenta paso a paso. ¿Qué te da?",
  "Vas encaminado. Ahora vuelve al ejercicio con eso en mente: el último paso es tuyo.",
];

const ACTIVATION_REPLIES = [
  "Buen razonamiento: separaste el problema en dos pasos, cuánto podías gastar y cuántos videos cabían en eso. ¿Cuál de los dos pasos te costó más?",
  "Eso que hiciste, buscar un número que no conocías usando lo que sí sabías, es exactamente lo que hace el álgebra. ¿Te habías dado cuenta de que ya pensabas así?",
  "Ahora vamos a darle un nombre a ese número desconocido. Sigue cuando quieras.",
];

const ACTIVATION_STUCK =
  "No pasa nada. Piénsalo así: si no quieres bajar de 30 %, ¿cuánta batería puedes gastar en total?";

function studentTurns(history: TutorMessage[]): TutorMessage[] {
  return history.filter((m) => m.role === "student");
}

function looksStuck(text: string | undefined): boolean {
  if (!text) return false;
  const t = text.trim().toLowerCase();
  return t.length < 4 || /no s[eé]|ni idea|no entiendo|no entend[ií]|ayuda/.test(t);
}

function replyText(ctx: TutorContext, history: TutorMessage[]): string {
  const turns = studentTurns(history);
  const last = turns[turns.length - 1]?.text;

  switch (ctx.purpose) {
    case "activation": {
      if (looksStuck(last)) return ACTIVATION_STUCK;
      const idx = Math.max(0, Math.min(turns.length - 1, ACTIVATION_REPLIES.length - 1));
      return ACTIVATION_REPLIES[idx]!;
    }
    case "verification-help": {
      if (turns.length === 0) {
        const id = ctx.item?.misconception?.id;
        return (id && MISCONCEPTION_QUESTIONS[id]) ?? GENERIC_HELP;
      }
      if (looksStuck(last)) {
        return ctx.item?.hint ? `Una pista: ${ctx.item.hint} ¿Qué te sale si lo intentas así?` : FOLLOW_UPS[0]!;
      }
      return FOLLOW_UPS[Math.min(turns.length - 1, FOLLOW_UPS.length - 1)]!;
    }
    case "project-feedback": {
      const p = ctx.project;
      if (!p) return "Cuéntame tu fórmula y qué representa la letra.";
      if (turns.length === 0) {
        return `Tu fórmula ${p.expression} usa bien la letra ${p.variable} para «${p.meaning}». Una pregunta para pensarla mejor: si ${p.variable} fuera 0, ¿cuánto daría, y tiene sentido eso en tu situación?`;
      }
      return "Buena reflexión. Pensar en los casos extremos es lo que hacen los científicos para probar una fórmula. Tu tarjeta está lista.";
    }
  }
}

/** Divide el texto en fragmentos para imitar la escritura progresiva. */
function* chunks(text: string): Generator<string> {
  const words = text.split(/(\s+)/);
  for (let k = 0; k < words.length; k += 6) yield words.slice(k, k + 6).join("");
}

export class MockTutor implements TutorProvider {
  readonly name = "simulado" as const;

  constructor(private readonly delayMs = 0) {}

  async *reply(context: TutorContext, history: TutorMessage[]): AsyncIterable<string> {
    for (const piece of chunks(replyText(context, history))) {
      if (this.delayMs > 0) await new Promise((r) => setTimeout(r, this.delayMs));
      yield piece;
    }
  }
}
