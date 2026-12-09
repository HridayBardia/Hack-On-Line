import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { AddMentorForm, AssignMentorForm, RemoveMentor, UnassignTeam } from "@/components/portal/MentorsAdmin";
import { listMentors, listTeamsWithMentors } from "@/lib/server/mentors";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Mentors admin | Hack On-Line 2027", description: "Organiser view of mentors and which teams each one looks after.", robots: { index: false } };

const cell = "py-2 pr-4 align-top";

export default async function MentorsAdminPage() {
  await requireAdmin();
  const [mentors, teams] = await Promise.all([listMentors(), listTeamsWithMentors()]);
  const unassigned = teams.filter((t) => !t.mentorEmail).length;
  const load = new Map<string, number>();
  for (const t of teams) if (t.mentorEmail) load.set(t.mentorEmail, (load.get(t.mentorEmail) ?? 0) + 1);

  return (
    <>
      <PageHeader title="Mentors">Add mentors, give them teams, and see who still has no one to ask.</PageHeader>

      <Panel title="Mentors">
        <AddMentorForm />
        <ul className="mt-4 divide-y divide-white/10">
          {mentors.map((m) => (
            <li key={m.email} className="flex flex-wrap items-center justify-between gap-3">
              <span className="py-2 text-sm break-all text-text-muted">
                <span className="text-foreground">{m.name}</span> · {m.email} · {load.get(m.email) ?? 0} team(s)
              </span>
              <RemoveMentor email={m.email} name={m.name} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Assign teams to a mentor" className="mt-5">
        <AssignMentorForm mentors={mentors} teams={teams.map((t) => ({ id: t.id, name: t.name, members: t.members, mentor: t.mentor }))} />
      </Panel>

      <Panel title={`Teams (${unassigned} without a mentor)`} className="mt-5">
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <thead className="border-b border-white/10 text-text-muted">
              <tr>
                {["Team", "Members", "Mentor", ""].map((h, i) => (
                  <th key={i} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-text-muted">
              {teams.map((t) => (
                <tr key={t.id}>
                  <td className={`${cell} text-foreground`}>{t.name}</td>
                  <td className={cell}>{t.members}</td>
                  <td className={cell}>{t.mentor ?? "-"}</td>
                  <td className={cell}>{t.mentorEmail && <UnassignTeam teamId={t.id} team={t.name} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!teams.length && <p className="py-3 text-text-muted">No teams yet.</p>}
        </div>
      </Panel>
    </>
  );
}
