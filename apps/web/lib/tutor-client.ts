import type { TutorRequest } from "./tutor-request";

export const TUTOR_UNAVAILABLE =
  "El tutor no está disponible en este momento. Puedes pedir una pista o seguir intentándolo: lo estás haciendo bien.";

/**
 * Pide una respuesta al tutor y la entrega a medida que llega.
 * `onText` recibe el texto acumulado.
 */
export async function streamTutor(
  request: TutorRequest,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch("/api/tutor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
    ...(signal ? { signal } : {}),
  });
  if (!res.ok || !res.body) {
    onText(TUTOR_UNAVAILABLE);
    return TUTOR_UNAVAILABLE;
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    onText(text);
  }
  text += decoder.decode();
  const final = text.trim() || TUTOR_UNAVAILABLE;
  onText(final);
  return final;
}
