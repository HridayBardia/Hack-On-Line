"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText } from "lucide-react";
import { useNow } from "@/hooks/useNow";
import { EVENT_END, EVENT_START } from "@/lib/event";
import { TRACKS_RELEASE, formatSpan } from "@/lib/schedule";
import { cn } from "@/lib/utils";

const START = Date.parse(EVENT_START);
const END = Date.parse(EVENT_END);

type Props = {
  /** "panel" shows both times large. "line" is one short strip for the top of a page. */
  variant?: "panel" | "line";
  /** In the portal, "where to read them" points at News */
  portal?: boolean;
  /** A path that shows its own panel, so the strip is left out there */
  hideOn?: string;
  className?: string;
};

/**
 * When the problem statements come out and when building starts. Everyone needs to know this,
 * so it is on every page. It follows the clock: before release, the 15 minutes to read, then building.
 */
export function StatementNotice({ variant = "line", portal = false, hideOn, className }: Props) {
  const now = useNow(10_000);
  const path = usePathname();
  if ((hideOn && path === hideOn) || (now !== null && now >= END)) return null;

  const released = now !== null && now >= TRACKS_RELEASE;
  const building = now !== null && now >= START;

  const where = portal ? (
    <>
      Read them in <Link href="/portal/announcements" className="font-semibold text-brand-cyan underline underline-offset-4">News</Link> or on Unstop.
    </>
  ) : (
    <>Read them in your portal or on Unstop.</>
  );

  if (variant === "line") {
    return (
      <p className={cn("flex gap-3 border border-brand-cyan/40 bg-[#07181d] px-4 py-3 text-sm leading-relaxed text-foreground", released && "border-brand-green/60", className)}>
        <FileText className={cn("mt-0.5 size-5 shrink-0", released ? "text-brand-green" : "text-brand-cyan")} aria-hidden="true" />
        <span>
          {released ? (
            <>
              <strong>Problem statements are out.</strong> {where} {building ? "Build until 9:00 AM IST on 28 February." : "Start building at 9:00 AM IST."}
            </>
          ) : (
            <>
              <strong>Problem statements come out at 8:45 AM IST on 27 February,</strong> 15 minutes before hacking starts. Start building at 9:00 AM.
            </>
          )}
        </span>
      </p>
    );
  }

  const times = [
    { time: "8:45 AM", name: "Problem statements come out", detail: "Read them with your team and choose one.", on: released && !building },
    { time: "9:00 AM", name: "Start building", detail: "The 24 hours begin. Make your first commit after this.", on: building },
  ];

  return (
    <div className={cn("panel p-5 sm:p-6", released ? "panel-go" : "panel-info", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="text-xl text-foreground sm:text-2xl">
          {building ? "Build time" : released ? "Problem statements are out" : "You get the problem statements 15 minutes before the start"}
        </h3>
        {now !== null && !released && <p className="font-display text-lg font-semibold text-brand-cyan">Out in {formatSpan(TRACKS_RELEASE - now)}</p>}
      </div>
      <ol className="mt-4 grid gap-px bg-white/10 sm:grid-cols-2">
        {times.map((item) => (
          <li key={item.time} className={cn("bg-background p-4", item.on && "bg-[#0a1f10]")}>
            <p className={cn("font-display text-3xl font-bold tabular-nums", item.on ? "text-brand-green" : "text-brand-cyan")}>
              {item.time} <span className="text-base font-semibold text-text-muted">IST, 27 February</span>
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-foreground">{item.name}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-text-muted">{item.detail}</p>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-text-muted">
        {released ? where : portal ? "They will be in News here and on Unstop. Nobody gets them earlier, so be online by 8:45." : "They will be in your portal and on Unstop. Nobody gets them earlier, so be online by 8:45."}
      </p>
    </div>
  );
}
