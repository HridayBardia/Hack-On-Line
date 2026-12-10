import Link from "next/link";
import { Award, Bot, Gift, Sparkles, Trophy, Users } from "lucide-react";
import { REGISTRATION_DEADLINE_TEXT } from "@/lib/event";
import { PRIZES_PATH } from "@/lib/rewards";

// Same look as the fair-play cards: dark rounded panels, a mono code and one accent colour each
const perks = [
  {
    code: "REWARD 01",
    title: "Certificate",
    detail: "A certificate of participation for every registered participant, for your CV, LinkedIn or college record.",
    icon: Award,
    accent: "#27F657",
  },
  {
    code: "REWARD 02",
    title: "AI credits",
    detail: "Credits from our sponsors for AI models and tools, to build with during the 24 hours and after it.",
    icon: Bot,
    accent: "#02E2F8",
  },
  {
    code: "REWARD 03",
    title: "Goodies",
    detail: "Goodies from our sponsors for registered participants.",
    icon: Gift,
    accent: "#9BFFB3",
  },
  {
    code: "REWARD 04",
    title: "Industry exposure",
    detail: "Tech and software industry experts review every project over three rounds. The top 10 teams present live.",
    icon: Users,
    accent: "#94F3FF",
  },
];

export function PrizesSection() {
  return (
    <section id="prizes" aria-labelledby="prizes-heading" className="relative z-10 mx-auto w-full max-w-7xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-28">
      <div className="mb-8 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-400">
        <span className="size-1.5 rounded-full bg-brand-green" />
        <span>Prizes &amp; rewards</span>
      </div>
      <h2 id="prizes-heading" className="text-3xl text-foreground sm:text-5xl">
        Win up to ₹15,000. Everyone takes something home.
      </h2>

      <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.9fr)]">
        {/* The prize pool */}
        <div
          data-scroll="rise"
          className="prize-pool relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-brand-green/40 bg-[#0A0D0F] p-7 sm:p-9"
        >
          <div className="flex items-center justify-between">
            <span className="rounded-xl border-2 border-brand-green/40 bg-brand-green/10 p-2.5 text-brand-green">
              <Trophy className="size-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-[10px] font-black uppercase tracking-wider text-brand-green">Prize pool</span>
          </div>
          <div className="mt-10">
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">Cash prizes up to</p>
            <p className="prize-amount mt-2 font-display text-6xl font-bold leading-none sm:text-7xl">₹15,000</p>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              For the winning teams, decided by the judges after the live top-10 round on 28 February.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={PRIZES_PATH} className="btn btn-primary">
              <Sparkles className="size-4" aria-hidden="true" />
              See all prizes
            </Link>
            <span className="text-xs text-zinc-400">Register by {REGISTRATION_DEADLINE_TEXT}</span>
          </div>
        </div>

        {/* What every participant gets */}
        <div className="grid gap-5 sm:grid-cols-2">
          {perks.map((perk) => {
            const Icon = perk.icon;
            return (
              <div
                key={perk.code}
                data-scroll="rise"
                className="rounded-3xl border-2 border-white/15 bg-[#0A0D0F] p-6 transition-colors duration-300 hover:border-white/30 sm:p-7"
              >
                <div className="mb-3 flex items-center gap-3">
                  <span
                    className="rounded-xl border-2 p-2.5"
                    style={{ borderColor: `${perk.accent}50`, backgroundColor: `${perk.accent}15`, color: perk.accent }}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] font-black uppercase tracking-wider" style={{ color: perk.accent }}>
                    {perk.code}
                  </span>
                </div>
                <h3 className="mb-2 text-base font-bold text-white">{perk.title}</h3>
                <p className="text-xs leading-relaxed text-zinc-300">{perk.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-xs text-zinc-400">
        All prizes and rewards are subject to registration. See the{" "}
        <Link href="/terms" className="text-zinc-300 underline underline-offset-4 hover:text-white">terms and conditions</Link>.
      </p>
    </section>
  );
}
