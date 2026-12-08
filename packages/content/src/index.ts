import { algebraM1Input } from "./algebra/m1";
import { moduleSchema, type Module } from "./schema";

export * from "./schema";

/** Álgebra M1, validado y con valores por defecto aplicados. */
export const algebraM1: Module = moduleSchema.parse(algebraM1Input);

export const modules: Record<string, Module> = {
  [algebraM1.id]: algebraM1,
};

export function getModule(id: string): Module | undefined {
  return modules[id];
}
