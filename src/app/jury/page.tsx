import { Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { CONTACT_EMAIL } from "@/lib/event";
import { ROUNDS } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";
import { getJuror, listAssignments } from "@/lib/server/judging";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Jury portal | Hack On-Line 2027", description: "Teams assigned to you for judging, with times and meeting links.", robots: { index: false } };

export default async function JuryPage() {
  const user = await requireUser("/jury");
  const juror = await getJuror(user.email);

  if (!juror) {
    return (
      <>
        <Panel title="Jury portal" className="max-w-xl">
          <p className="break-words text-text-muted">
            {user.email} is not on the jury list. Sign in with the address the organisers invited, or write to {CONTACT_EMAIL}.
          </p>
        </Panel>
      </>
    );
  }

  const assigned = await listAssignments(juror.email);
  const done = assigned.filter((a) => a.total !== null).length;

  return (
    <>
      <PageHeader title="Your teams">Welcome, {juror.name}. Read the README, meet the team, then score.</PageHeader>

      <Panel tone="go">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-display text-xl font-bold text-foreground">{done} of {assigned.length} scored</p>
          <p className="text-sm text-text-muted">{assigned.length - done} left</p>
        </div>
        <div className="mt-3 flex h-2 gap-1" aria-hidden="true">
          {assigned.length ? (
            assigned.map((a) => <span key={a.id} className={`flex-1 ${a.total === null ? "bg-white/10" : "bg-brand-green"}`} />)
          ) : (
            <span className="flex-1 bg-white/10" />
          )}
        </div>
      </Panel>

      {assigned.length === 0 && (
        <Panel className="mt-5">
          <p className="text-text-muted">No teams are assigned to you yet.</p>
        </Panel>
      )}

      {ROUNDS.map((round) => {
        const inRound = assigned.filter((a) => a.round === round.id);
        if (!inRound.length) return null;
        return (
          <section key={round.id} className="mt-8">
            <h2 className="text-2xl text-foreground">{round.name}</h2>
            <p className="mt-1 max-w-2xl text-sm text-text-muted">{round.focus}</p>
            <ul className="mt-4 space-y-3">
              {inRound.map((a) => {
                const start = a.startsAt.getTime();
                const scored = a.total !== null;
                return (
                  <li key={a.id} className={`panel flex flex-wrap items-center gap-x-6 gap-y-4 p-5 ${scored ? "panel-go" : ""}`}>
                    <div className="w-24 shrink-0">
                      <p className="font-display text-xl font-bold text-brand-cyan">{formatTime(start)}</p>
                      <p className="text-sm text-text-muted">{formatDay(start)} IST</p>
                    </div>
                    <div className="min-w-40 flex-1">
                      <h3 className="text-xl break-words text-foreground">{a.team}</h3>
                      <p className={`text-sm ${scored ? "text-brand-green" : "text-text-muted"}`}>
                        {scored ? `Scored ${a.total}/100` : "Not scored"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 max-sm:w-full">
                      <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary max-sm:flex-1">
                        <Video className="size-4" aria-hidden="true" />
                        Join meeting
                      </a>
                      <Link href={`/jury/${a.id}`} className="btn btn-primary max-sm:flex-1">
                        {scored ? "Edit score" : "Open and score"}
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
