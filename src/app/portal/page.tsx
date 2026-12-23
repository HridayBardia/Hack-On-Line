import { Calendar, Check, FileText, Flag, Trophy, UserCheck, Users, Video } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { StatementNotice } from "@/components/common/StatementNotice";
import { Countdown } from "@/components/Countdown";
import { Panel } from "@/components/portal/AppShell";
import { InviteCard } from "@/components/portal/InviteCard";
import { JoinFromLink } from "@/components/portal/JoinFromLink";
import { Slot } from "@/components/portal/Slot";
import { CALENDAR_URL, CONTACT_EMAIL, EVENT_START, teamsOpen, TEAM_MAX } from "@/lib/event";
import { listAnnouncements } from "@/lib/server/announcements";
import { getSubmissionStatus, teamSlots } from "@/lib/server/judging";
import { mentorOfTeam } from "@/lib/server/mentors";
import { requireRegistered } from "@/lib/server/session";
import { siteBase } from "@/lib/server/site";
import { getTeamView } from "@/lib/server/teams";
import { normalizeTeamCode } from "@/lib/validation";

export const metadata: Metadata = { title: "Participant portal | Hack On-Line 2027", description: "Your Hack On-Line 2027 countdown, team and next steps.", robots: { index: false } };

export default async function PortalPage({ searchParams }: PageProps<"/portal">) {
  const { user, profile } = await requireRegistered("/portal");
  const [query, team, news] = await Promise.all([searchParams, getTeamView(user.id), listAnnouncements(3)]);
  const open = teamsOpen();
  const [slots, submission, mentor] = team ? await Promise.all([teamSlots(team.id), getSubmissionStatus(team.id), mentorOfTeam(team.id)]) : [[], null, null];
  const linkCode = typeof query.code === "string" ? normalizeTeamCode(query.code) : "";
  // A team comes first: anyone without one is asked to create or join before anything else
  if (!team && !linkCode) redirect(query.notice === "team" ? "/portal/team?notice=team" : "/portal/team");

  const now = new Date().getTime();
  const started = now >= Date.parse(EVENT_START);
  const nextSlot = slots.find((s) => s.startsAt.getTime() + s.minutes * 60_000 > now);
  const seatsLeft = team ? TEAM_MAX - team.members.length : 0;

  // The one thing worth doing now, in plain words
  const action = !team
    ? { text: "Make a team, or join your friends with their code.", label: "Set up your team", href: "/portal/team" }
    : open && seatsLeft > 0
      ? { text: "Send the link or code below to your teammates.", label: "", href: "" }
      : !submission
        ? started
          ? { text: "Submit your README, live link and GitHub repo before code freeze, 28 Feb at 9:00 AM IST.", label: "Submit your project", href: "/portal/project" }
          : { text: "You're all set. Be online by 8:45 AM IST on 27 Feb for the problem statements, then start building at 9:00 AM.", label: "See what to submit", href: "/portal/project" }
        : { text: "Your project is in. Check your judging time.", label: "See judging slots", href: "/portal/judging" };

  const steps = [
    { label: "Registered", detail: "Done", done: true, href: "/portal/profile", icon: UserCheck },
    { label: "Team", detail: team ? `${team.members.length} of ${TEAM_MAX} seats filled` : "Not set up", done: !!team, href: "/portal/team", icon: Users },
    { label: "Project", detail: submission ? "Submitted" : started ? "Not submitted" : "Opens 27 Feb, 9:00 AM", done: !!submission, href: "/portal/project", icon: FileText },
    { label: "Judging", detail: slots.length ? "Time set" : "Waiting for a time", done: slots.length > 0, href: "/portal/judging", icon: Video },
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

      <h1 className="text-5xl break-words text-foreground [text-shadow:0_2px_24px_#000] sm:text-6xl">Hi, {profile.fullName.split(" ")[0]}</h1>
      <p className="mt-3 text-lg text-text-muted">{team ? `You are building with ${team.name}. ` : ""}{action.text}</p>
      {action.label && (
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={action.href} className="btn btn-primary">{action.label}</Link>
        </div>
      )}

      {team && open && seatsLeft > 0 && <InviteCard code={team.code} base={siteBase()} seatsLeft={seatsLeft} className="mt-6" />}

      <StatementNotice variant="panel" portal className="mt-8" />

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Time left" tone="info">
          <Countdown ready />
          <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-6 w-full">
            <Calendar className="size-4" aria-hidden="true" />
            Add to calendar
          </a>
        </Panel>

        <Panel title="Your steps">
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
      </div>

      {nextSlot && (
        <Panel title="Your next judging slot" tone="info" className="mt-5">
          <Slot slot={nextSlot} />
        </Panel>
      )}

      {mentor && (
        <Panel title="Your mentor" className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-text-muted">
              <span className="font-display text-lg font-bold text-foreground">{mentor.name}</span> can help with bugs, design and deployment.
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

      {news.length > 0 && (
        <Panel title="News" className="mt-5" aside={<Link href="/portal/announcements" className="text-sm text-brand-cyan underline underline-offset-4">See all</Link>}>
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

      <p className="mt-8 text-sm text-text-muted">
        Need help? Write to {CONTACT_EMAIL}, or read the{" "}
        <Link href="/guides/24-hour-virtual-hackathon" className="text-brand-cyan underline underline-offset-4">hackathon guide</Link>.
      </p>
    </>
  );
}
