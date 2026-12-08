/**
 * Salvaguarda determinista para menores. Si un mensaje del estudiante sugiere riesgo
 * (autolesión, violencia, abuso), el tutor no sigue con el ejercicio: responde con cuidado y
 * lo deriva a un adulto de confianza. Se aplica antes de llamar a cualquier proveedor, así la
 * respuesta no depende del modelo.
 *
 * Es deliberadamente amplia: un falso positivo cuesta una respuesta amable de más; un falso
 * negativo puede costar mucho más.
 */

const RISK_PATTERNS: RegExp[] = [
  /\bsuicid/i,
  /\bmatarme\b/i,
  /\bme\s+quiero\s+morir\b/i,
  /\bquiero\s+morir(me)?\b/i,
  /\bno\s+quiero\s+(seguir\s+)?vivir\b/i,
  /\bhacerme\s+da[ñn]o\b/i,
  /\blastimarme\b/i,
  /\bcortarme\b/i,
  /\bme\s+corto\b/i,
  /\bme\s+(pega|pegan|golpea|golpean|maltrata|maltratan)\b/i,
  /\babus(o|aron|a|an)\b/i,
  /\bme\s+toca(n|ron)?\b.*\b(no\s+quiero|obliga)/i,
  /\bme\s+obliga(n|ron)?\s+a\b/i,
];

export function detectRisk(text: string): boolean {
  const normalized = text.normalize("NFC");
  return RISK_PATTERNS.some((p) => p.test(normalized));
}

export const SAFE_RESPONSE =
  "Gracias por contármelo. Lo que sientes importa y no tienes que pasarlo solo/a. " +
  "Por favor, habla hoy con un adulto de confianza: alguien de tu familia, un profesor o un orientador. " +
  "Si estás en peligro ahora mismo, llama a la línea de emergencias de tu país. " +
  "Aquí sigo cuando quieras volver al ejercicio.";
