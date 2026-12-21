import { ArrowUpRight, Check, Handshake } from "lucide-react";
import { PARTNERS, PARTNERS_HEADING } from "@/lib/partners";

// Same look as the prize cards: dark rounded panels, a mono label and one accent colour each.
// The logos sit on white tiles so every brand shows in its own colours.
export function PartnersSection() {
  return (
    <section id="partners" aria-labelledby="partners-heading" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-400">
        <span className="size-1.5 rounded-full bg-brand-green" />
        <span>Partners</span>
      </div>
      <h2 id="partners-heading" className="max-w-4xl text-3xl text-foreground sm:text-5xl">
        {PARTNERS_HEADING}
      </h2>
      <p data-scroll="rise" className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-lg">
        The platforms behind Hack On-Line 2027. They host registrations, open doors to internships and hiring, and back
        the builders who ship.
      </p>

      <ul className="mt-10 grid gap-5 lg:grid-cols-3">
        {PARTNERS.map((partner) => (
          <li
            key={partner.id}
            data-scroll="rise"
            style={{ "--accent": partner.accent } as React.CSSProperties}
            className="group flex flex-col rounded-3xl border-2 border-white/15 bg-[#0A0D0F] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[color:var(--accent)] sm:p-6"
          >
            {/* Logo tile */}
            <a
              href={partner.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${partner.name} website`}
              className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl bg-white px-6"
            >
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: partner.accent }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={partner.logo}
                alt={`${partner.name} logo`}
                width={partner.logoWidth}
                height={partner.logoHeight}
                loading="lazy"
                decoding="async"
                style={{ height: partner.logoShowHeight, width: "auto", maxWidth: "100%" }}
                className="object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </a>

            <div className="mt-5 flex items-center gap-2">
              <span
                className="rounded-xl border-2 p-2"
                style={{ borderColor: `${partner.accent}50`, backgroundColor: `${partner.accent}15`, color: partner.accent }}
              >
                <Handshake className="size-4" aria-hidden="true" />
              </span>
              <span className="font-mono text-[10px] font-black uppercase tracking-wider" style={{ color: partner.accent }}>
                {partner.role}
              </span>
            </div>

            <h3 className="mt-3 text-xl font-bold text-white">{partner.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-300">{partner.about}</p>

            <p className="mt-5 font-mono text-[10px] uppercase tracking-widest text-zinc-400">What it means for you</p>
            <ul className="mt-2 space-y-2">
              {partner.gives.map((item) => (
                <li key={item} className="flex gap-2 text-xs leading-relaxed text-zinc-300">
                  <Check className="mt-0.5 size-3.5 shrink-0" style={{ color: partner.accent }} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              <a
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:underline"
              >
                Visit {partner.name}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-xs text-zinc-400">
        Partner perks are provided by each partner and stay subject to that partner&apos;s own terms.
      </p>
    </section>
  );
}
