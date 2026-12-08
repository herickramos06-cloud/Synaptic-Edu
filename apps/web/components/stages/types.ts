import type { Module } from "@repo/content";
import type { EventData, EventType, ModuleProgress } from "@repo/engine";

export interface StageProps {
  module: Module;
  progress: ModuleProgress;
  update: (fn: (p: ModuleProgress) => ModuleProgress) => void;
  track: (type: EventType, data?: EventData) => void;
  now: () => Date;
  onComplete: () => void;
}
