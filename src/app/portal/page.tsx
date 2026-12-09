import { Calendar, Check, FileText, Flag, Trophy, UserCheck, Users, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import { Panel } from "@/components/portal/AppShell";
import { JoinFromLink } from "@/components/portal/JoinFromLink";
import { CrewRail } from "@/components/portal/CrewRail";
import { JourneySection } from "@/components/sections/JourneySection";
import { Slot } from "@/components/portal/Slot";
import { CALENDAR_URL, CONTACT_EMAIL, EVENT_START, registrationOpen, TEAM_MAX } from "@/lib/event";
import { formatDay, formatTime } from "@/lib/schedule";
import { listAnnouncements } from "@/lib/server/announcements";
import { getSubmission, teamSlots } from "@/lib/server/judging";
import { mentorOfTeam } from "@/lib/server/mentors";
import { requireRegistered } from "@/lib/server/session";
import { getTeamView } from "@/lib/server/teams";
import { normalizeTeamCode } from "@/lib/validation";

export const metadata: Metadata = { title: "Participant portal | Hack On-Line 2027", description: "Your Hack On-Line 2027 countdown, team and next steps.", robots: { index: false } };

export default async function PortalPage({ searchParams }: PageProps<"/portal">) {
  const { user, profile } = await requireRegistered("/portal");
  const [query, team] = await Promise.all([searchParams, getTeamView(user.id)]);
  const open = registrationOpen();
  const [slots, submission, mentor] = team ? await Promise.all([teamSlots(team.id), getSubmission(team.id), mentorOfTeam(team.id)]) : [[], null, null];
  const news = (await listAnnouncements(3));
  const linkCode = typeof query.code === "string" ? normalizeTeamCode(query.code) : "";

  const now = new Date().getTime();
  const started = now >= Date.parse(EVENT_START);
  const nextSlot = slots.find((s) => s.startsAt.getTime() + s.minutes * 60_000 > now);

  // The one thing worth doing now
  const action = !team
    ? { text: "Create a team or join one with a code.", label: "Set up your team", href: "/portal/team" }
    : open && team.members.length < TEAM_MAX
      ? { text: `You have ${TEAM_MAX - team.members.length} open ${TEAM_MAX - team.members.length === 1 ? "seat" : "seats"}.`, label: "Invite teammates", href: "/portal/team" }
      : !submission
        ? { text: started ? "Judges read your README before they meet you." : "Get the README prompt ready before the sprint.", label: "Open your project", href: "/portal/project" }
        : { text: "Your README is in. Check your judging time.", label: "See judging slots", href: "/portal/judging" };

  const steps = [
    { label: "Registered", detail: "You are in", done: true, href: "/portal/profile", icon: UserCheck },
    { label: "Team", detail: team ? `${team.members.length} of ${TEAM_MAX} seats` : "Not set up", done: !!team, href: "/portal/team", icon: Users },
    { label: "README", detail: submission ? "Uploaded" : "Not uploaded", done: !!submission, href: "/portal/project", icon: FileText },
    { label: "Judging", detail: slots.length ? "Time allotted" : "Waiting for a time", done: slots.length > 0, href: "/portal/judging", icon: Video },
    { label: "Awards", detail: "28 Feb, 6:30 PM", done: false, href: "/portal", icon: Trophy },
  ];
  const nextStep = steps.findIndex((s) => !s.done);

  return (
    <>
      {query.notice === "team" && (
        <p role="alert" className="mb-5 border border-danger/40 bg-danger/5 p-3 text-sm text-danger-soft">
          You are registered, but we could not add you to that team (it may be full). Join or create one from the Team page.
        </p>
      )}
      {open && linkCode && !team && <div className="mb-5"><JoinFromLink code={linkCode} /></div>}
      {linkCode && team && linkCode !== team.code && (
        <p className="mb-5 text-sm text-danger-soft">Leave your current team before joining another with a link.</p>
      )}

      <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="min-w-0">
          <h1 className="text-5xl break-words text-foreground [text-shadow:0_2px_24px_#000] sm:text-7xl">Hi, {profile.fullName.split(" ")[0]}</h1>
          <p className="mt-3 font-display text-2xl font-bold text-brand-cyan sm:text-3xl">
            {team ? `You're building with ${team.name}.` : "You're in. Now find your crew."}
          </p>
          <p className="mt-4 text-lg text-text-muted">{action.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={action.href} className="btn btn-primary">{action.label}</Link>
            <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <Calendar className="size-4" aria-hidden="true" />
              Add to calendar
            </a>
          </div>
        </div>

        <Panel tone="info">
          <Countdown ready />
          <dl className="mt-6">
            {[
              { label: "Team", value: team?.name ?? "Not set up" },
              { label: "Seats filled", value: `${team?.members.length ?? 0} of ${TEAM_MAX}` },
              { label: "Next judging", value: nextSlot ? `${formatDay(nextSlot.startsAt.getTime())}, ${formatTime(nextSlot.startsAt.getTime())}` : "Not allotted" },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 border-t border-white/10 py-3">
                <dt className="text-text-muted">{row.label}</dt>
                <dd className="min-w-0 truncate font-display text-lg font-bold text-foreground">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
      {news.length > 0 && (
        <Panel title="Announcements" tone="info" className="mt-10" aside={<Link href="/portal/announcements" className="text-sm text-brand-cyan underline underline-offset-4">All announcements</Link>}>
          <ul className="divide-y divide-white/10">
            {news.map((a) => (
              <li key={a.id} className="py-3 first:pt-0 last:pb-0">
                <h3 className="text-lg break-words text-foreground">{a.title}</h3>
                <p className="mt-1 line-clamp-3 text-sm whitespace-pre-line text-text-muted">{a.body}</p>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {mentor && (
        <Panel title="Your mentor" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-text-muted">
              <span className="font-display text-lg font-bold text-foreground">{mentor.name}</span> can help with debugging, architecture and deployment.
            </p>
            {mentor.meetingLink && (
              <a href={mentor.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary max-sm:w-full">
                <Video className="size-4" aria-hidden="true" />
                Office hours
              </a>
            )}
          </div>
        </Panel>
      )}

      <Panel title="Your build line" className="mt-10">
        <ol className="trace">
          {steps.map((step, i) => {
            const Icon = step.done ? Check : i === steps.length - 1 ? Flag : step.icon;
            return (
              <li key={step.label} className="trace-step" data-state={step.done ? "done" : i === nextStep ? "next" : "later"} data-link={i < nextStep - 1 ? "on" : "off"}>
                <span className="trace-node"><Icon className="size-4" aria-hidden="true" /></span>
                <Link href={step.href} className="group block">
                  <span className="block font-display font-semibold text-foreground group-hover:text-brand-cyan">{step.label}</span>
                  <span className="block text-sm text-text-muted">{step.detail}</span>
                  <span className="sr-only">{step.done ? "Done" : "To do"}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Panel>

      {nextSlot && (
        <Panel title="Next judging slot" tone="info" className="mt-5">
          <Slot slot={nextSlot} />
        </Panel>
      )}

      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-3xl text-foreground sm:text-4xl">{team ? team.name : "Your crew"}</h2>
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm text-brand-cyan">{team?.members.length ?? 0}/{TEAM_MAX} members</span>
            <Link href="/portal/team" className="inline-flex min-h-11 items-center text-sm text-brand-cyan underline underline-offset-4">Manage team</Link>
          </div>
        </div>
        <CrewRail teamName={team?.name ?? "No team yet"} code={team?.code} members={team?.members ?? []} leaderId={team?.leaderId} userId={user.id} />
      </section>

      <div className="mt-14">
        <JourneySection embedded />
      </div>
      <p className="mt-6 text-sm text-text-muted">
        Need help? Write to {CONTACT_EMAIL}, or read the{" "}
        <Link href="/guides/24-hour-virtual-hackathon" className="text-brand-cyan underline underline-offset-4">hackathon guide</Link>.
      </p>
    </>
  );
}
