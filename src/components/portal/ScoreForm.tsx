"use client";

import { useState } from "react";
import { submitScore } from "@/app/jury/actions";
import { FormMessage, SubmitButton, useFormAction } from "@/components/ui/form";
import { CRITERIA, MAX_SCORE, type Scores, weightedTotal } from "@/lib/judging";
import { cn } from "@/lib/utils";
import { Panel } from "./AppShell";

export function ScoreForm({ assignmentId, saved, feedback }: { assignmentId: string; saved: Scores | null; feedback: string | null }) {
  const { state, pending, formProps } = useFormAction(submitScore.bind(null, assignmentId));
  const [values, setValues] = useState<Scores>(saved ?? {});
  const scored = CRITERIA.filter((c) => values[c.id] !== undefined).length;

  return (
    <form {...formProps} className="space-y-4">
      {CRITERIA.map((criterion) => {
        const value = values[criterion.id];
        return (
          <Panel key={criterion.id} tone={value === undefined ? undefined : "go"} className="!p-5">
            <fieldset>
              <legend className="sr-only">{criterion.title}, worth {criterion.weight} points</legend>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg text-foreground">{criterion.title}</h2>
                  <p className="text-sm text-text-muted">{criterion.summary}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="font-display text-2xl font-bold text-brand-green">
                    {value === undefined ? "–" : Math.round((value / MAX_SCORE) * criterion.weight * 10) / 10}
                  </span>
                  <span className="text-sm text-text-muted"> / {criterion.weight}</span>
                </p>
              </div>
              <p className="mt-3 border-l-2 border-brand-cyan/50 pl-3 text-sm leading-relaxed text-text-muted">{criterion.guide}</p>

              {/* A meter: everything up to the chosen number fills */}
              <div className="mt-4 grid grid-cols-6 gap-1 sm:grid-cols-11">
                {Array.from({ length: MAX_SCORE + 1 }, (_, n) => (
                  <label key={n} className="cursor-pointer">
                    <input
                      type="radio"
                      name={criterion.id}
                      value={n}
                      required
                      defaultChecked={saved?.[criterion.id] === n}
                      onChange={() => setValues((current) => ({ ...current, [criterion.id]: n }))}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        "flex h-11 w-full items-center justify-center font-mono text-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-brand-cyan",
                        value === n
                          ? "bg-brand-green font-bold text-black"
                          : value !== undefined && n < value
                            ? "bg-brand-green/25 text-foreground"
                            : "bg-white/6 text-text-muted hover:bg-white/14",
                      )}
                    >
                      {n}
                    </span>
                  </label>
                ))}
              </div>
              {state.fieldErrors?.[criterion.id] && <p className="mt-1.5 text-sm text-danger-soft">{state.fieldErrors[criterion.id]![0]}</p>}
            </fieldset>
          </Panel>
        );
      })}

      <Panel className="!p-5">
        <label htmlFor="feedback" className="mb-1.5 block text-sm font-medium text-foreground">
          Notes <span className="font-normal text-text-muted">(optional, seen by organisers only)</span>
        </label>
        <textarea
          id="feedback"
          name="feedback"
          rows={4}
          maxLength={4000}
          defaultValue={feedback ?? ""}
          className="w-full border border-white/12 bg-black/40 p-3.5 text-foreground focus:border-brand-cyan"
        />
      </Panel>

      {/* Stays in view while scoring */}
      <div className="sticky bottom-20 z-10 border border-brand-green/50 bg-background/95 p-4 backdrop-blur lg:bottom-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-text-muted">
            <span className="font-display text-4xl font-bold text-brand-green">{weightedTotal(values)}</span> / 100
            <span className="ml-3 text-sm">{scored} of {CRITERIA.length} marked</span>
          </p>
          <SubmitButton pending={pending}>{saved ? "Update score" : "Save score"}</SubmitButton>
        </div>
        <FormMessage state={state} className="mt-2" />
      </div>
    </form>
  );
}
