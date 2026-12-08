import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import {
  buildContextMessage,
  ClaudeTutor,
  createTutor,
  detectRisk,
  MockTutor,
  REFUSAL_FALLBACK,
  SAFE_RESPONSE,
  sanitizeHistory,
  toApiMessages,
  tutorReply,
  type TutorContext,
  type TutorMessage,
} from "./index";

async function collect(it: AsyncIterable<string>): Promise<string> {
  let out = "";
  for await (const piece of it) out += piece;
  return out;
}

const helpCtx: TutorContext = {
  purpose: "verification-help",
  moduleTitle: "La x: ponerle nombre a lo desconocido",
  conceptName: "Variable",
  item: {
    prompt: "Si x = 5, ¿cuánto vale 2x?",
    answer: "10",
    hint: "2x significa 2 · x.",
    studentAnswers: ["25"],
    misconception: { id: "yuxtaposicion", name: "Dígitos pegados", description: "Lee 2x como dígitos pegados." },
  },
};

describe("salvaguarda", () => {
  it.each(["me quiero morir", "a veces pienso en el suicidio", "quiero hacerme daño", "en mi casa me pegan"])(
    "detecta riesgo en «%s»",
    (text) => expect(detectRisk(text)).toBe(true),
  );

  it.each(["no entiendo nada", "esto me mata de aburrimiento jaja", "2x es 25", "la cosa más tres"])(
    "no exagera con «%s»",
    (text) => expect(detectRisk(text)).toBe(false),
  );

  it("responde con cuidado sin llamar al proveedor", async () => {
    const calls: number[] = [];
    const provider = {
      name: "simulado" as const,
      async *reply() {
        calls.push(1);
        yield "no debería llegar";
      },
    };
    const text = await collect(tutorReply(provider, helpCtx, [{ role: "student", text: "me quiero morir" }]));
    expect(text).toBe(SAFE_RESPONSE);
    expect(calls).toEqual([]);
  });
});

describe("límites", () => {
  it("recorta mensajes largos y conversaciones largas", () => {
    const long: TutorMessage[] = Array.from({ length: 30 }, (_, k) => ({
      role: k % 2 ? "tutor" : "student",
      text: "a".repeat(2000),
    }));
    const clean = sanitizeHistory(long);
    expect(clean).toHaveLength(12);
    expect(clean.every((m) => m.text.length === 600)).toBe(true);
  });
});

describe("tutor simulado", () => {
  it("abre con una pregunta sobre el error típico, sin dar la respuesta", async () => {
    const text = await collect(new MockTutor().reply(helpCtx, []));
    expect(text).toContain("2x");
    expect(text).toContain("?");
    expect(text).not.toMatch(/\b10\b/);
  });

  it("ofrece la pista si el estudiante está trabado", async () => {
    const text = await collect(new MockTutor().reply(helpCtx, [{ role: "student", text: "no sé" }]));
    expect(text).toContain("2x significa 2 · x.");
  });

  it("conversa en la activación", async () => {
    const ctx: TutorContext = { purpose: "activation", moduleTitle: "M1", opening: "¿Cómo lo pensaste?" };
    const text = await collect(
      new MockTutor().reply(ctx, [{ role: "student", text: "reste 80 menos 30 y dividi entre 2" }]),
    );
    expect(text).toMatch(/dos pasos/);
  });

  it("comenta el proyecto con una pregunta", async () => {
    const ctx: TutorContext = {
      purpose: "project-feedback",
      moduleTitle: "M1",
      project: {
        situation: "Plan de celular",
        variable: "g",
        meaning: "gigas extra",
        expression: "10 + 2g",
        values: [{ input: 1, output: 12 }],
      },
    };
    const text = await collect(new MockTutor().reply(ctx, []));
    expect(text).toContain("10 + 2g");
    expect(text).toContain("?");
  });
});

describe("selección de proveedor", () => {
  it("usa el simulado sin clave y Claude con clave", () => {
    expect(createTutor({}).name).toBe("simulado");
    expect(createTutor({ ANTHROPIC_API_KEY: "test", TUTOR_PROVIDER: "simulado" }).name).toBe("simulado");
    expect(createTutor({ ANTHROPIC_API_KEY: "test" }).name).toBe("claude");
  });
});

describe("tutor con Claude", () => {
  it("pone el contexto en el primer mensaje y termina con el usuario", () => {
    const msgs = toApiMessages({ ...helpCtx, opening: "¿Cómo llegaste a 25?" }, [
      { role: "tutor", text: "¿Cómo llegaste a 25?" },
    ]);
    expect(msgs[0]?.role).toBe("user");
    expect(String(msgs[0]?.content)).toContain("Respuesta correcta (no la digas): 10");
    expect(msgs[1]?.role).toBe("assistant");
    expect(msgs[msgs.length - 1]?.role).toBe("user");
  });

  it("el contexto describe el error típico y el propósito", () => {
    const text = buildContextMessage(helpCtx);
    expect(text).toContain("Error típico detectado: Dígitos pegados");
    expect(text).toContain("se equivocó");
  });

  type FakeEvent = { type: "content_block_delta"; delta: { type: "text_delta"; text: string } };

  function fakeClient(events: FakeEvent[], stopReason: string, captured: unknown[]): Anthropic {
    return {
      beta: {
        messages: {
          stream(params: unknown) {
            captured.push(params);
            return {
              async *[Symbol.asyncIterator]() {
                for (const e of events) yield e;
              },
              finalMessage: async () => ({ stop_reason: stopReason }),
            };
          },
        },
      },
    } as unknown as Anthropic;
  }

  it("transmite el texto y pide el modelo, el esfuerzo y el respaldo configurados", async () => {
    const captured: unknown[] = [];
    const client = fakeClient(
      [
        { type: "content_block_delta", delta: { type: "text_delta", text: "¿Qué significa " } },
        { type: "content_block_delta", delta: { type: "text_delta", text: "2x?" } },
      ],
      "end_turn",
      captured,
    );
    const text = await collect(new ClaudeTutor({ client }).reply(helpCtx, []));
    expect(text).toBe("¿Qué significa 2x?");
    expect(captured[0]).toMatchObject({
      model: "claude-opus-5-5",
      thinking: { type: "adaptive" },
      output_config: { effort: "low" },
      fallbacks: "default",
      betas: ["server-side-fallback-2026-07-01"],
    });
  });

  it("si toda la cadena declina, responde con un mensaje neutro", async () => {
    const text = await collect(new ClaudeTutor({ client: fakeClient([], "refusal", []) }).reply(helpCtx, []));
    expect(text).toBe(REFUSAL_FALLBACK);
  });
});
