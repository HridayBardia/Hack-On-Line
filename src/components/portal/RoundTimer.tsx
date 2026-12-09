"use client";

import { useNow } from "@/hooks/useNow";

/**
 * Counts down to the moment judging starts: the team's own slot once allotted,
 * the round's start until then.
 */
export function RoundTimer({ startsAt, endsAt, own }: { startsAt: number; endsAt?: number; own: boolean }) {
  const now = useNow(1000);
  const left = now === null ? 0 : startsAt - now;

  if (now !== null && left <= 0) {
    const over = endsAt !== undefined && now >= endsAt;
    return (
      <p className={`flex items-center gap-3 font-display text-xl font-bold ${over ? "text-text-muted" : "text-brand-green"}`}>
        {!over && <span aria-hidden="true" className="size-3 animate-pulse rounded-full bg-brand-green shadow-[0_0_12px_#27f657]" />}
        {over ? "Your slot has ended" : own ? "Your judging is on now. Join the meeting." : "This round has started"}
      </p>
    );
  }

  const total = Math.ceil(left / 1000);
  const parts = [
    { unit: "days", value: Math.floor(total / 86_400) },
    { unit: "hours", value: Math.floor(total / 3600) % 24 },
    { unit: "minutes", value: Math.floor(total / 60) % 60 },
    { unit: "seconds", value: total % 60 },
  ];
  const label = own ? "Your judging starts in" : "Round starts in";

  return (
    <div>
      <p className="mb-2 text-sm text-text-muted">{label}</p>
      <p className="sr-only">
        {now === null ? "Loading countdown" : `${parts[0].value} days, ${parts[1].value} hours, ${parts[2].value} minutes`}
      </p>
      <div aria-hidden="true" className="grid max-w-md grid-cols-4 gap-2">
        {parts.map((part) => (
          <div key={part.unit} className="border border-brand-cyan/30 bg-black/50 py-3 text-center">
            <span className={`block font-display text-3xl font-bold tabular-nums sm:text-4xl ${part.unit === "seconds" ? "text-brand-green" : "text-foreground"}`}>
              {now === null ? "--" : String(part.value).padStart(2, "0")}
            </span>
            <span className="text-xs text-text-muted">{part.unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
