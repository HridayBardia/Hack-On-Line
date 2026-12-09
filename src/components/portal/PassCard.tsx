"use client";

import { type PointerEvent, useMemo, useRef } from "react";

/** Bars drawn from the text, so each person's pass has its own barcode. */
function barcode(text: string) {
  let seed = 7;
  for (const c of text) seed = (seed * 31 + c.charCodeAt(0)) % 2147483647;
  let x = 0;
  let d = "";
  while (x < 92) {
    seed = (seed * 48271) % 2147483647;
    const w = 1 + (seed % 3);
    d += `M${x} 0h${w}v20h-${w}z`;
    x += w + 1 + ((seed >> 3) % 2);
  }
  return { d, width: x };
}

/** The participant's lanyard pass. It fills in as the form is typed and tilts under the pointer. */
export function PassCard({ name, line, college, code }: { name: string; line: string; college: string; code: string }) {
  const card = useRef<HTMLDivElement>(null);
  const bars = useMemo(() => barcode(`${name}${code}`), [name, code]);
  const initials = name.trim().split(/\s+/).map((part) => part[0] ?? "").slice(0, 2).join("").toUpperCase() || "?";

  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (!card.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    card.current.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg)`;
  };
  const rest = () => {
    if (card.current) card.current.style.transform = "";
  };

  return (
    <div aria-hidden="true" onPointerMove={tilt} onPointerLeave={rest} className="pass-swing mx-auto w-64 [perspective:900px]">
      <div className="mx-auto h-14 w-5 bg-[repeating-linear-gradient(45deg,#27f657,#27f657_3px,#1fd047_3px,#1fd047_6px)]" />
      <div className="mx-auto -mt-1 h-4 w-10 rounded-sm bg-gradient-to-b from-zinc-300 to-zinc-600" />
      <div ref={card} className="-mt-1 overflow-hidden rounded-2xl border border-white/15 bg-surface shadow-[0_30px_60px_-20px_rgba(39,246,87,0.35)] transition-transform duration-150 ease-out">
        <div className="relative h-20 bg-gradient-to-br from-brand-green-soft to-brand-green">
          <span className="absolute top-3 left-1/2 h-1.5 w-12 -translate-x-1/2 rounded-full bg-background" />
        </div>
        <div className="px-4 pb-4 text-center">
          <div className="relative mx-auto -mt-10 grid size-20 place-items-center rounded-full border-4 border-surface bg-background font-display text-2xl font-bold text-foreground ring-2 ring-brand-green">
            {initials}
          </div>
          <p className="mt-3 truncate font-display text-lg font-bold text-foreground">{name.trim() || "Your name"}</p>
          <p className="truncate text-sm text-brand-cyan">{line}</p>
          <p className="mt-1 h-5 truncate text-xs text-text-muted">{college}</p>
          <div className="mt-4 border-t border-dashed border-white/15 pt-3">
            <svg viewBox={`0 0 ${bars.width} 20`} preserveAspectRatio="none" className="h-8 w-full text-foreground/80">
              <path d={bars.d} fill="currentColor" />
            </svg>
            <p className="mt-1.5 font-mono text-[11px] tracking-[0.28em] text-text-muted">{code || "HACKON-2027"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
