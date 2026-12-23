"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { AccountLink } from "@/components/common/AccountLink";
import { useInView } from "@/hooks/useInView";
import { usePinnedScroll } from "@/hooks/usePinnedScroll";
import { PARTNERS, PARTNERS_HEADING } from "@/lib/partners";

// The cables and plugs of our logo, as a circuit board: each partner plugs into Hack On-Line.
// Wide screens hold the board in place. Each scroll reveals a partner: first the logo, then its cable.
// When all are in, current runs down every cable at once and the transistors in the chip start switching.
// Small screens show one cable running down the page to the chip, with every partner's details open.

const COUNT = PARTNERS.length;
const STEPS = COUNT + 1; // the last step starts the board up
// Points on the way from one step to the next
const SHOW_AT = 0.25; // the logo appears
const WIRE_FROM = 0.4; // its cable sets off
const PLUG_AT = 0.85; // its cable is plugged in
const START_MS = 1500; // from the first current to "Running"
const PLUG_ROOM = 58; // straight run before the socket, so the plug goes in level
const PLUG_LENGTH = 50; // a waiting plug hangs beside the logo, never on top of it

type Wire = { d: string; x: number; y: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** Position inside `root`. Ignores transforms, which would throw the cables off. */
function boxIn(element: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = element; node && node !== root; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y, width: element.offsetWidth, height: element.offsetHeight };
}

/** A see-through transistor, drawn around its own centre: gate on the left, drain and source on the right */
function Transistor({ x, y, order }: { x: number; y: number; order: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="chip-transistor" style={{ "--k": order } as CSSProperties}>
        <rect x="-15" y="-15" width="30" height="30" rx="4" className="chip-glass" />
        <path d="M-15 0H-5M-5 -8V8M1 -9V9M1 -6H8V-15M1 6H8V15" className="chip-legs" />
        <path d="M-10 -11H2" className="chip-shine" />
      </g>
    </g>
  );
}

/** What is inside the chip. One corner per partner: its socket feeds four transistors, which feed the logo. */
function ChipCircuit({ powered }: { powered: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 280" className="absolute inset-0 size-full">
      {PARTNERS.map((partner, i) => (
        <g
          key={partner.id}
          data-on={i < powered}
          className="chip-corner"
          style={{ color: partner.accent }}
          transform={`translate(${i % 2 ? 320 : 0} ${i < 2 ? 0 : 280}) scale(${i % 2 ? -1 : 1} ${i < 2 ? 1 : -1})`}
        >
          <path d="M0 84H15M30 69V38L38 30H40M70 30H82M112 30H124M139 45V58" className="chip-trace" />
          <path d="M0 84H30V38L38 30H139V58" pathLength={100} className="chip-current" />
          {[[30, 84], [55, 30], [97, 30], [139, 30]].map(([x, y], k) => (
            <Transistor key={k} x={x} y={y} order={k} />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function PartnersSection() {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(COUNT); // logos revealed so far
  const [powered, setPowered] = useState(0); // partners plugged in so far
  const [running, setRunning] = useState(false); // all in, current flowing
  const [started, setStarted] = useState(false); // the first current has reached the logo
  const [wires, setWires] = useState<Wire[]>([]);

  const trackRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const plateRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wireRefs = useRef<(SVGPathElement | null)[]>([]);
  const plugRefs = useRef<(SVGGElement | null)[]>([]);
  const stepRef = useRef<number | null>(0);
  const live = useInView(boardRef, 0.05);

  /** Draws every cable for a scroll position. Null means nothing is pinned, so all are plugged in. */
  const paint = useCallback((step: number | null) => {
    stepRef.current = step;
    const track = trackRef.current;
    const list = listRef.current;
    if (!track || !list) return;
    const screen = window.innerHeight;

    if (!window.matchMedia("(min-width: 1024px)").matches) {
      // Small screens: the cable lights up as far as the visitor has read
      const rect = list.getBoundingClientRect();
      const lit = step === null ? rect.height : Math.min(rect.height, Math.max(0, screen * 0.62 - rect.top));
      list.style.setProperty("--lit", `${Math.round(lit)}px`);
      const passed = (line: number) => plateRefs.current.filter((plate) => plate && boxIn(plate, list).y + plate.offsetHeight / 2 <= line).length;
      setShown(step === null ? COUNT : passed(screen * 0.8 - rect.top));
      setPowered(passed(lit));
      setRunning(lit >= rect.height - 1);
      return;
    }

    // The first partner comes in while the board arrives, the others while it is held in place
    const arrived = clamp(1 - track.getBoundingClientRect().top / (screen * 0.6));
    const way = PARTNERS.map((_, i) => (step === null ? 1 : i === 0 ? arrived : clamp(step - (i - 1))));
    const reach = way.map((amount) => clamp((amount - WIRE_FROM) / (PLUG_AT - WIRE_FROM)));
    reach.forEach((amount, i) => {
      const wire = wireRefs.current[i];
      const plug = plugRefs.current[i];
      if (!wire || !plug) return;
      const length = wire.getTotalLength();
      const drawn = PLUG_LENGTH + (length - PLUG_LENGTH) * amount;
      const at = wire.getPointAtLength(drawn);
      const ahead = wire.getPointAtLength(Math.min(length, drawn + 1));
      const behind = wire.getPointAtLength(drawn - 1);
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
      wire.style.strokeDasharray = `${length}`;
      wire.style.strokeDashoffset = `${length - drawn}`;
      plug.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${angle})`);
    });
    setPowered(reach.filter((amount) => amount >= 0.999).length);
    setShown(way.filter((amount) => amount >= SHOW_AT).length);
    setRunning(step === null || step >= COUNT - 1 + SHOW_AT);
    if (step !== null) setActive(Math.min(COUNT, Math.floor(step + 1 - SHOW_AT)));
  }, []);

  const { pinned, scrollToStep } = usePinnedScroll(trackRef, STEPS, paint);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStarted(true), START_MS);
    return () => {
      window.clearTimeout(timer);
      setStarted(false);
    };
  }, [running]);

  // Clicking a partner scrolls to it, so the scroll position and the board always agree
  const select = (index: number) => {
    if (!scrollToStep(index)) setActive(index);
  };

  // Route the cables from where the plates and the core really are
  useEffect(() => {
    const board = boardRef.current;
    const core = coreRef.current;
    if (!board || !core) return;
    const route = () => {
      const hub = boxIn(core, board);
      setWires(
        plateRefs.current.flatMap((plate, i) => {
          if (!plate) return [];
          const from = boxIn(plate, board);
          const right = i % 2 === 1;
          const way = right ? -1 : 1;
          const startX = right ? from.x : from.x + from.width;
          const startY = from.y + from.height / 2;
          const x = right ? hub.x + hub.width : hub.x;
          const y = hub.y + hub.height * (i < 2 ? 0.3 : 0.7);
          const bendEnd = x - way * PLUG_ROOM;
          // 45 degrees like the traces in the logo, or steeper when there is no room for it
          const run = Math.min(Math.abs(y - startY), Math.max(0, Math.abs(bendEnd - startX) - 12));
          return [{ d: `M${startX} ${startY}H${bendEnd - way * run}L${bendEnd} ${y}H${x}`, x, y }];
        })
      );
    };
    const sizes = new ResizeObserver(route);
    sizes.observe(board);
    sizes.observe(core);
    return () => sizes.disconnect();
  }, []);

  useEffect(() => paint(stepRef.current), [wires, paint]);

  return (
    <section id="partners" aria-labelledby="partners-heading" className="w-full">
      <div ref={trackRef} className="board-track">
        <div className="pin-view board-view mx-auto w-full max-w-6xl px-4 sm:px-6">
          <h2 id="partners-heading" className="text-2xl text-foreground sm:text-4xl">
            {PARTNERS_HEADING}
          </h2>
          <p data-scroll="rise" className="mt-2 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            They host registrations, spread the word to students, open doors to internships and hiring, and back the
            builders who ship.
            <span className="hidden lg:inline">{pinned ? " Keep scrolling to connect them and start the board." : " Pick one to see what it brings."}</span>
          </p>

          <div ref={boardRef} data-live={live} data-running={running} className="board relative mt-5">
            {/* Cables, drawn on wide screens only */}
            <svg aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 hidden size-full overflow-visible lg:block">
              {wires.map((wire, i) => (
                <g key={PARTNERS[i].id} data-shown={i < shown} data-on={i < powered} data-active={i === active} className="board-cable" style={{ color: PARTNERS[i].accent }}>
                  <path d={wire.d} className="board-etch" />
                  <path ref={(el) => void (wireRefs.current[i] = el)} d={wire.d} className="board-wire" />
                  <path d={wire.d} className="board-flow" />
                  <circle cx={wire.x} cy={wire.y} r="9" className="board-spark" />
                  <path d={wire.d} pathLength={100} className="board-surge" />
                  <g className="board-plug" ref={(el) => void (plugRefs.current[i] = el)}>
                    <rect x="-40" y="-5" width="10" height="10" fill="currentColor" />
                    <path d="M-32 -11h20l4 4v14l-4 4h-20z" fill="currentColor" />
                    <path d="M-26 -5v10M-20 -5v10" stroke="#050607" strokeWidth="2" />
                    <rect x="-8" y="-6" width="12" height="12" fill="#F2F7F5" />
                  </g>
                </g>
              ))}
            </svg>

            <ul ref={listRef} className="board-list">
              {PARTNERS.map((partner, i) => (
                <li
                  key={partner.id}
                  data-shown={i < shown}
                  data-on={i < powered}
                  data-active={i === active}
                  style={{ "--accent": partner.accent } as CSSProperties}
                  className="board-partner"
                >
                  <div
                    ref={(el) => void (plateRefs.current[i] = el)}
                    className={`board-plate ${i % 2 ? "lg:col-start-3 lg:justify-self-end" : "lg:col-start-1"} ${i < 2 ? "lg:row-start-1" : "lg:row-start-2"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={partner.logo}
                      alt={`${partner.name} logo`}
                      width={partner.logoWidth}
                      height={partner.logoHeight}
                      loading="lazy"
                      decoding="async"
                      style={{ height: partner.logoShowHeight }}
                      className="w-auto max-w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => select(i)}
                      aria-pressed={i === active}
                      aria-controls={`partner-${partner.id}`}
                      aria-label={`${partner.name}, ${partner.role}`}
                      className="absolute inset-0 hidden cursor-pointer lg:block"
                    />
                  </div>

                  <div id={`partner-${partner.id}`} data-active={i === active} className="board-details">
                    <div>
                      <h3 className="text-2xl text-foreground">{partner.name}</h3>
                      <p className="font-display text-base font-semibold text-[color:var(--accent)]">{partner.role}</p>
                      <p className="mt-2 text-sm leading-relaxed text-text-muted">{partner.about}</p>
                    </div>
                    <ul className="space-y-2 text-sm leading-snug text-foreground">
                      {partner.gives.map((item) => (
                        <li key={item} className="flex gap-2.5">
                          <Check className="mt-0.5 size-4 shrink-0 text-[color:var(--accent)]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    {/* No rel="nofollow": the Eventopia MoU promises a do-follow link */}
                    <a href={partner.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary justify-self-start whitespace-nowrap">
                      Visit {partner.name}
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>

            {/* Hack On-Line: a see-through chip that powers up with every partner */}
            <div ref={coreRef} className="board-core" style={{ "--power": powered / COUNT } as CSSProperties}>
              <ChipCircuit powered={powered} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.webp" alt="Hack On-Line" width={700} height={475} loading="lazy" decoding="async" className="board-logo" />
              <p className="relative mt-[3%] font-display text-xs font-semibold text-foreground sm:text-sm">
                {running ? (
                  <span className="text-brand-green">{started ? "Running" : "Starting up"}</span>
                ) : (
                  <>
                    <span className="text-brand-green">{powered}</span> of {COUNT} plugged in
                  </>
                )}
              </p>
            </div>

            <div data-active={active === COUNT} className="board-details board-finale">
              <div>
                <h3 className="text-2xl text-foreground">All connected. Now build.</h3>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">
                  Problem statements come out at 8:45 AM IST on 27 February 2027, and building starts at 9:00 AM. It is free to enter, alone or in a team of up to five.
                </p>
              </div>
              <ul className="space-y-2 text-sm leading-snug text-foreground">
                {PARTNERS.map((partner) => (
                  <li key={partner.id} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0" style={{ color: partner.accent }} aria-hidden="true" />
                    <span>
                      {partner.name}, <span className="text-text-muted">{partner.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <AccountLink className="btn btn-primary justify-self-start whitespace-nowrap" />
            </div>
          </div>

          <p className="mt-3 text-xs text-text-muted">
            Partner perks are provided by each partner and stay subject to that partner&apos;s own terms.
          </p>
        </div>
      </div>
    </section>
  );
}
