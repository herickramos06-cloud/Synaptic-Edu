import type { Metadata } from "next";
import { ModulePlayer } from "../../components/ModulePlayer";

export const metadata: Metadata = { title: "Álgebra · M1 — La x" };

export default function M1Page() {
  return <ModulePlayer moduleId="algebra-m1" />;
}
