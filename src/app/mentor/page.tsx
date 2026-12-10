import { Video } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { ProjectLinks } from "@/components/portal/ProjectLinks";
import { CONTACT_EMAIL } from "@/lib/event";
import { getMentor, mentorTeams } from "@/lib/server/mentors";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Mentor portal | Hack On-Line 2027", description: "The teams assigned to you as a mentor.", robots: { index: false } };

export default async function MentorPage() {
  const user = await requireUser("/mentor");
  const mentor = await getMentor(user.email);

  if (!mentor) {
    return (
      <Panel title="Mentor portal" className="max-w-xl">
        <p className="break-words text-text-muted">
          {user.email} is not on the mentor list. Sign in with the address the organisers invited, or write to {CONTACT_EMAIL}.
        </p>
      </Panel>
    );
  }

  const teams = await mentorTeams(mentor.email);

  return (
    <>
      <PageHeader
        title="Your teams"
        actions={
          mentor.meetingLink && (
            <a href={mentor.meetingLink} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
              <Video className="size-4" aria-hidden="true" />
              Your office-hours link
            </a>
          )
        }
      >
        Welcome, {mentor.name}. These teams can come to you for help with debugging, architecture and deployment.
      </PageHeader>

      {teams.length === 0 && (
        <Panel>
          <p className="text-text-muted">No teams are assigned to you yet.</p>
        </Panel>
      )}

      <ul className="space-y-4">
        {teams.map((team) => (
          <li key={team.id}>
            <Panel title={team.name} aside={<span className="font-mono text-sm text-brand-cyan">{team.code}</span>}>
              <p className={`text-sm ${team.hasReadme ? "text-brand-green" : "text-text-muted"}`}>
                {team.hasReadme ? "Project submitted" : "Not submitted yet"}
              </p>
              {team.hasReadme && (
                <div className="mt-3">
                  <ProjectLinks liveUrl={team.liveUrl} repoUrl={team.repoUrl} />
                </div>
              )}
              <ul className="mt-3 divide-y divide-white/10 text-sm">
                {team.members.map((m, i) => (
                  <li key={i} className="py-2 text-text-muted">
                    <span className="text-foreground">{m.name}</span>
                    {m.college ? ` · ${m.college}` : ""}
                  </li>
                ))}
              </ul>
            </Panel>
          </li>
        ))}
      </ul>
    </>
  );
}
