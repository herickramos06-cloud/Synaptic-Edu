/**
 * Identificador aleatorio. `crypto.randomUUID` solo existe en contextos seguros (https o
 * localhost); en una prueba por la red local (http://192.168...) no está, así que hay respaldo.
 */
export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      // contexto no seguro: seguimos con el respaldo
    }
  }
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${rand()}-${rand()}`;
}
