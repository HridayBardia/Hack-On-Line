import type { Metadata } from "next";
import { PageHeader } from "@/components/portal/AppShell";
import { CrewRail } from "@/components/portal/CrewRail";
import { TeamPanel } from "@/components/portal/TeamPanel";
import { teamsOpen, TEAM_MAX } from "@/lib/event";
import { requireRegistered } from "@/lib/server/session";
import { siteBase } from "@/lib/server/site";
import { getTeamView } from "@/lib/server/teams";

export const metadata: Metadata = { title: "Your team | Hack On-Line 2027", description: "Manage your hackathon team and share the team code or join link with teammates.", robots: { index: false } };

export default async function TeamPage({ searchParams }: PageProps<"/portal/team">) {
  const { user } = await requireRegistered("/portal/team");
  const [team, query] = await Promise.all([getTeamView(user.id), searchParams]);
  const open = teamsOpen();

  return (
    <>
      {!team && query.notice === "team" && (
        <p role="alert" className="mb-5 border border-danger/40 bg-danger/5 p-3 text-sm text-danger-soft">
          You are registered, but we could not add you to that team (it may be full or the name was just taken). Create or join one below.
        </p>
      )}
      <PageHeader title={team ? team.name : "First, set up your team"}>
        {team
          ? open ? "Teams lock when hacking starts, 27 Feb at 9:00 AM IST." : "Teams are locked because the hackathon has started."
          : `Create a team or join one to continue. Up to ${TEAM_MAX} people. Going solo? Make a team of one, so you can submit and be judged.`}
      </PageHeader>
      <TeamPanel team={team} userId={user.id} open={open} base={siteBase()} />
      {team && (
        <div className="mt-8">
          {/* A new key restarts the badge physics when someone joins or leaves */}
          <CrewRail key={team.members.map((m) => m.userId).join()} teamName={team.name} code={team.code} members={team.members} leaderId={team.leaderId} userId={user.id} />
        </div>
      )}
    </>
  );
}