import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { RoundTimer } from "@/components/portal/RoundTimer";
import { Slot } from "@/components/portal/Slot";
import { RubricMatrix } from "@/components/sections/RubricMatrix";
import { ROUNDS } from "@/lib/judging";
import { evaluationCriteria } from "@/lib/rubric";
import { teamSlots } from "@/lib/server/judging";
import { requireRegistered } from "@/lib/server/session";
import { getTeamView } from "@/lib/server/teams";

export const metadata: Metadata = { title: "Judging | Hack On-Line 2027", description: "Your judging times, meeting links and scoring criteria.", robots: { index: false } };

export default async function JudgingPage() {
  const { user } = await requireRegistered("/portal/judging");
  const team = await getTeamView(user.id);
  const slots = team ? await teamSlots(team.id) : [];
  const now = new Date().getTime();

  return (
    <>
      <PageHeader title="Judging">Your times and meeting links. Join a few minutes early.</PageHeader>

      <div className="space-y-4">
        {ROUNDS.map((round) => {
          const mine = slots.filter((s) => s.round === round.id);
          // Count to the next slot that has not finished, or the round's start if none is allotted
          const next = mine.find((s) => s.startsAt.getTime() + s.minutes * 60_000 > now) ?? mine[mine.length - 1];
          // Only teams that make the top 10 get a slot, so there is no timer for others
          const timed = round.id !== 3 || !!next;
          return (
            <Panel key={round.id} title={round.name} tone={mine.length ? "info" : undefined} aside={<span className="text-sm text-text-muted">{round.when}</span>}>
              <div className="grid items-center gap-6 lg:grid-cols-2">
                <div>
                  <p className={timed ? "mb-5 text-sm text-text-muted" : "text-sm text-text-muted"}>{round.focus}</p>
                  {timed && (
                    <RoundTimer
                      startsAt={next ? next.startsAt.getTime() : Date.parse(round.at)}
                      endsAt={next && next.startsAt.getTime() + next.minutes * 60_000}
                      own={!!next}
                    />
                  )}
                </div>
                {mine.length ? (
                  <div className="space-y-5 border-white/10 max-lg:border-t max-lg:pt-5 lg:border-l lg:pl-6">
                    {mine.map((slot) => <Slot key={`${slot.startsAt.getTime()}-${slot.meetingLink}`} slot={slot} />)}
                  </div>
                ) : (
                  <p className="border border-dashed border-white/15 p-5 text-center text-sm text-text-muted">
                    {round.id === 3 ? "Only the top 10 teams get a slot in this round." : "Your time and meeting link will appear here."}
                  </p>
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      <section className="mt-14">
        <h2 className="text-3xl text-foreground sm:text-4xl">What judges score</h2>
        <p className="mt-2 text-text-muted">Pick one of the four criteria that add up to 100%.</p>
        <RubricMatrix criteria={evaluationCriteria} embedded />
      </section>
    </>
  );
}
