import { getModule, type Item, type Module } from "@repo/content";
import { formatExpression } from "@repo/engine";
import { createTutor, tutorReply, type TutorContext } from "@repo/tutor";
import { tutorRequestSchema, type TutorRequest } from "../../../lib/tutor-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tutor = createTutor({
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  TUTOR_MODEL: process.env.TUTOR_MODEL,
  TUTOR_EFFORT: process.env.TUTOR_EFFORT,
  TUTOR_PROVIDER: process.env.TUTOR_PROVIDER,
});

/* ---------- Límite simple por dirección (protege el costo de la API) ---------- */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 40;
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_REQUESTS;
}

/* ---------- Contexto armado en el servidor a partir del contenido ---------- */

function findItem(module: Module, itemId: string): Item | undefined {
  return [
    module.activation.challenge,
    ...module.verification.items,
    ...module.connections.map((c) => c.check),
  ].find((i) => i.id === itemId);
}

function answerText(item: Item): string {
  switch (item.type) {
    case "multiple-choice":
      return item.options.find((o) => o.correct)?.text ?? "";
    case "numeric":
      return `${item.answer}${item.unit ? ` ${item.unit}` : ""}`;
    case "expression":
    case "translate":
      return formatExpression(item.answer);
  }
}

function buildContext(module: Module, req: TutorRequest): TutorContext | null {
  const base = { purpose: req.purpose, moduleTitle: module.title };

  if (req.purpose === "project-feedback") {
    const p = req.project;
    if (!p) return null;
    const situation = module.project.situations.find((s) => s.id === p.situationId);
    return {
      ...base,
      project: {
        situation: situation?.label ?? "Otra situación",
        variable: p.variable,
        meaning: p.meaning,
        expression: formatExpression(p.expression),
        values: p.values,
      },
    };
  }

  const itemId = req.itemId ?? (req.purpose === "activation" ? module.activation.challenge.id : undefined);
  const item = itemId ? findItem(module, itemId) : undefined;
  if (!item) return null;
  const misconception = module.misconceptions.find((m) => m.id === req.misconceptionId);
  const concept = module.concepts.find((c) => c.id === item.skill);
  const prompt = item.type === "translate" ? `${item.prompt} Frase: «${item.phrase}»` : item.prompt;

  return {
    ...base,
    ...(concept ? { conceptName: concept.name } : {}),
    ...(req.purpose === "activation" ? { opening: module.activation.tutorOpening } : {}),
    item: {
      prompt,
      ...(item.context ? { context: item.context } : {}),
      answer: answerText(item),
      hint: item.hint,
      studentAnswers: req.studentAnswers ?? [],
      ...(misconception
        ? { misconception: { id: misconception.id, name: misconception.name, description: misconception.description } }
        : {}),
    },
  };
}

/* ---------- Rutas ---------- */

export function GET() {
  return Response.json({ provider: tutor.name });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return new Response("Demasiadas preguntas seguidas. Espera un momento y vuelve a intentarlo.", { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response("Solicitud inválida.", { status: 400 });
  }
  const parsed = tutorRequestSchema.safeParse(body);
  if (!parsed.success) return new Response("Solicitud inválida.", { status: 400 });

  const module = getModule(parsed.data.moduleId);
  const context = module ? buildContext(module, parsed.data) : null;
  if (!context) return new Response("Contexto no encontrado.", { status: 400 });

  const encoder = new TextEncoder();
  const iterator = tutorReply(tutor, context, parsed.data.history)[Symbol.asyncIterator]();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await iterator.next();
        if (done) controller.close();
        else controller.enqueue(encoder.encode(value));
      } catch (error) {
        console.error("[tutor] error del proveedor:", error);
        controller.enqueue(encoder.encode("\n\n(Me desconecté un momento. Vuelve a escribirme, por favor.)"));
        controller.close();
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Tutor-Provider": tutor.name,
    },
  });
}
