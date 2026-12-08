"use client";

import { buildExpositionSequence, evaluateDiagnostic } from "@repo/engine";
import { useCallback, useMemo } from "react";
import { ConceptStep, MachineStep, ReinforcementCard, SliderStep, StoryStep, TranslatorStep } from "./exposition-steps";
import type { StageProps } from "./types";

export function ExpositionStage({ module, progress, update, track, onComplete }: StageProps) {
  const weak = progress.diagnostic?.weak;
  const sequence = useMemo(() => {
    const reinforcements = weak
      ? module.reinforcements.filter((r) => weak.includes(r.prerequisite))
      : evaluateDiagnostic(module, progress.diagnostic?.answers ?? {}).reinforcements;
    return buildExpositionSequence(module, reinforcements);
  }, [module, weak, progress.diagnostic?.answers]);

  const index = Math.min(progress.exposition.index, sequence.length - 1);
  const entry = sequence[index];

  const next = useCallback(() => {
    track("interaction", { action: "step-done", stepId: entry?.id ?? "" });
    if (index >= sequence.length - 1) {
      onComplete();
      return;
    }
    update((p) => ({ ...p, exposition: { index: index + 1 } }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [entry?.id, index, onComplete, sequence.length, track, update]);

  const trackStep = useCallback(
    (action: string, data?: Record<string, string | number | boolean>) => track("interaction", { action, ...data }),
    [track],
  );

  if (!entry) return null;

  return (
    <div className="stack">
      <div className="spread">
        <p className="eyebrow">Exploración</p>
        <span className="tiny muted">
          {index + 1} de {sequence.length}
        </span>
      </div>
      <div key={entry.id}>
        {entry.kind === "reinforcement" ? (
          <ReinforcementCard reinforcement={entry.reinforcement} onNext={next} />
        ) : entry.step.kind === "story" ? (
          <StoryStep step={entry.step} onNext={next} track={trackStep} />
        ) : entry.step.kind === "concept" ? (
          <ConceptStep step={entry.step} onNext={next} />
        ) : entry.step.kind === "machine" ? (
          <MachineStep step={entry.step} onNext={next} track={trackStep} />
        ) : entry.step.kind === "translator" ? (
          <TranslatorStep step={entry.step} onNext={next} track={trackStep} />
        ) : (
          <SliderStep step={entry.step} onNext={next} track={trackStep} />
        )}
      </div>
    </div>
  );
}
