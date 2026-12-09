import type { Metadata } from "next";
import Link from "next/link";
import { AcceptInvite } from "@/components/portal/AcceptInvite";
import { Panel } from "@/components/portal/AppShell";
import { AuthShell, BrandLogo } from "@/components/portal/AuthShell";
import { registrationOpen, TEAM_MAX } from "@/lib/event";
import { requireRegistered } from "@/lib/server/session";
import { findInvite, getTeamView } from "@/lib/server/teams";

// The address holds a secret token, so it is never sent on as a referrer
export const metadata: Metadata = { title: "Team invite | Hack On-Line 2027", description: "Accept your invitation to join a Hack On-Line 2027 hackathon team.", robots: { index: false }, referrer: "no-referrer" };

export default async function InvitePage({ params }: PageProps<"/invite/[token]">) {
  const { token } = await params;
  const path = `/invite/${encodeURIComponent(token)}`;
  const { user } = await requireRegistered(path);
  const [invite, team] = await Promise.all([findInvite(token), getTeamView(user.id)]);

  let problem = "";
  if (!invite || invite.acceptedAt || invite.expiresAt.getTime() < new Date().getTime()) {
    problem = "This invite has expired or was already used. Ask your teammate to send a new one, or to share the team code.";
  } else if (invite.email !== user.email) {
    problem = `This invite was sent to a different address, and you are signed in as ${user.email}. Sign out and use the invited account, or enter the team code from the email in your portal.`;
  } else if (!registrationOpen()) {
    problem = "Teams are locked because the hackathon has started.";
  } else if (team) {
    problem = `You are already in the team “${team.name}”. Leave it first, then open this link again.`;
  } else if (invite.memberCount >= TEAM_MAX) {
    problem = `“${invite.teamName}” is already full.`;
  }

  return (
    <AuthShell signedIn aside={<BrandLogo className="w-56 sm:w-80" />}>
      <Panel tone={problem ? undefined : "go"} className="mx-auto max-w-md !p-7 sm:!p-9">
        <h1 className="text-3xl text-foreground">Team invite</h1>
        {problem || !invite ? (
          <p className="mt-4 leading-relaxed break-words text-text-muted">{problem}</p>
        ) : (
          <>
            <p className="mt-4 text-text-muted">You are invited to join</p>
            <p className="mt-1 font-display text-3xl font-bold break-words text-brand-green">{invite.teamName}</p>
            <p className="mt-2 font-mono text-sm text-brand-cyan">{invite.memberCount}/{TEAM_MAX} members</p>
            <AcceptInvite token={token} />
          </>
        )}
        <p className="mt-5">
          <Link href="/portal" className="text-sm text-brand-cyan underline underline-offset-4">Go to your portal</Link>
        </p>
      </Panel>
    </AuthShell>
  );
}
