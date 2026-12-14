import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { Avatar } from "@/components/portal/Avatar";
import { ImportForm } from "@/components/portal/ImportForm";
import { getCounts, listByTeam, listParticipants, listUnclaimed, PAGE_SIZE, type Participant } from "@/lib/server/admin";
import { TEAM_MAX } from "@/lib/event";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Admin | Hack On-Line 2027", description: "Organiser view of participants, teams and Unstop imports.", robots: { index: false } };

const cell = "py-3 pr-4 align-top";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);
  // Team-wise is the default; the flat list is one click away
  const byTeam = query.view !== "people";

  const [counts, rows, grouped, unclaimed] = await Promise.all([
    getCounts(),
    byTeam ? Promise.resolve([]) : listParticipants({ search, page }),
    byTeam ? listByTeam(search) : Promise.resolve(null),
    listUnclaimed(50),
  ]);
  const participants = rows.slice(0, PAGE_SIZE);
  const pageLink = (target: number) => `/admin?${new URLSearchParams({ view: "people", ...(search && { q: search }), page: String(target) })}`;
  const viewLink = (people: boolean) => `/admin?${new URLSearchParams({ ...(people && { view: "people" }), ...(search && { q: search }) })}`;

  const stats = [
    { label: "Registered here", value: counts.registered },
    { label: "Teams", value: counts.teams },
    { label: "Imported from Unstop", value: counts.imported },
    { label: "Unstop, not signed in", value: counts.waiting },
  ];

  return (
    <>
      <PageHeader
        title="Organiser admin"
        actions={
          // A plain link: this downloads a file
          <a href="/admin/export" className="btn btn-primary">
            <Download className="size-4" aria-hidden="true" />
            Export all (CSV)
          </a>
        }
      >
        Everyone registered here, and the people imported from Unstop.
      </PageHeader>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className={`panel flex flex-col-reverse justify-end p-5 ${i < 2 ? "panel-go" : "panel-info"}`}>
            <dt className="mt-1 text-sm text-text-muted">{stat.label}</dt>
            <dd className="font-display text-4xl font-bold text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <Panel
        title="Participants"
        className="mt-5"
        aside={
          <nav aria-label="View" className="flex gap-1 text-sm">
            {[
              { label: "By team", people: false },
              { label: "All participants", people: true },
            ].map((tab) => {
              const current = tab.people !== byTeam;
              return (
                <Link
                  key={tab.label}
                  href={viewLink(tab.people)}
                  aria-current={current ? "page" : undefined}
                  className={`chamfer px-3 py-1.5 ${current ? "bg-brand-green font-semibold text-black" : "bg-white/6 text-text-muted hover:text-foreground"}`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        }
      >
        <form action="/admin" className="flex gap-3">
          {!byTeam && <input type="hidden" name="view" value="people" />}
          <label htmlFor="q" className="sr-only">Search participants</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Name, email, phone, college or team"
            className="min-h-12 min-w-0 flex-1 border border-white/15 bg-background px-3.5 text-foreground focus:border-brand-cyan"
          />
          <button type="submit" className="btn btn-secondary">Search</button>
        </form>

        {grouped && <TeamGroups teams={grouped.teams} noTeam={grouped.noTeam} />}

        {!grouped && (
        <>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b border-white/10 text-text-muted">
              <tr>
                {["Name", "Contact", "College", "Status", "Team"].map((heading) => (
                  <th key={heading} scope="col" className="py-2 pr-4 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {participants.map((p) => (
                <tr key={p.userId} className="hover:bg-white/4">
                  <td className={`${cell} text-foreground`}>
                    <div className="flex items-start gap-3">
                      <Avatar name={p.name} className="size-8 text-xs" />
                      <div>
                        {p.name}
                        {p.onUnstop && <span className="ml-2 text-xs text-brand-cyan">Unstop</span>}
                        {p.github && (
                          <a href={p.github} target="_blank" rel="noopener noreferrer" className="block text-xs text-text-muted underline">GitHub</a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className={`${cell} text-text-muted`}>
                    {p.email}
                    <span className="block">{p.phone}</span>
                  </td>
                  <td className={`${cell} text-text-muted`}>{p.college ?? "-"}{p.branch && <span className="block text-xs">{p.branch}</span>}</td>
                  <td className={`${cell} text-text-muted`}>
                    {p.status}
                    {p.studyYear ? `, year ${p.studyYear}` : ""}
                    {p.gradYear ? ` (${p.gradYear})` : ""}
                  </td>
                  <td className={`${cell} text-text-muted`}>
                    {p.team ?? "Solo"}
                    {p.teamCode && <span className="block font-mono text-xs">{p.teamCode}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {participants.length === 0 && <p className="py-4 text-text-muted">No participants found.</p>}
        </div>

        <nav aria-label="Pages" className="mt-4 flex gap-5 text-sm text-brand-cyan">
          {page > 1 && <Link href={pageLink(page - 1)} className="underline underline-offset-4">Previous</Link>}
          {rows.length > PAGE_SIZE && <Link href={pageLink(page + 1)} className="underline underline-offset-4">Next</Link>}
        </nav>
        </>
        )}
      </Panel>

      <Panel title="Import from Unstop" className="mt-5">
        <ImportForm />
        {unclaimed.length > 0 && (
          <div className="mt-6">
            <h3 className="text-base text-foreground">Imported, not signed in yet (first {unclaimed.length})</h3>
            <ul className="mt-2 divide-y divide-white/10 text-sm text-text-muted">
              {unclaimed.map((p) => (
                <li key={p.email} className="py-2 break-all">
                  {p.name ?? "-"} · {p.email}
                  {p.team ? ` · ${p.team}` : ""}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
    </>
  );
}

type TeamGroup = Awaited<ReturnType<typeof listByTeam>>["teams"][number];

/** One card per team, with the leader first, then the people who have no team yet. */
function TeamGroups({ teams, noTeam }: { teams: TeamGroup[]; noTeam: Participant[] }) {
  if (teams.length === 0 && noTeam.length === 0) return <p className="py-4 text-text-muted">No participants found.</p>;
  return (
    <div className="mt-5 space-y-5">
      <p className="text-sm text-text-muted">
        {teams.length} {teams.length === 1 ? "team" : "teams"} · {teams.reduce((n, t) => n + t.members.length, 0)} people in teams · {noTeam.length} without a team
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {teams.map((team) => (
          <section key={team.id} className={`panel p-5 ${team.members.length >= TEAM_MAX ? "panel-go" : "panel-info"}`}>
            <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg break-words text-foreground">{team.name}</h3>
              <span className="font-mono text-xs text-brand-cyan">
                {team.code} · {team.members.length}/{TEAM_MAX}
              </span>
            </header>
            <ul className="mt-3 divide-y divide-white/10 text-sm">
              {team.members.map((m) => (
                <MemberRow key={m.userId} member={m} leader={m.userId === team.leaderId} />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {noTeam.length > 0 && (
        <section className="panel p-5">
          <h3 className="text-lg text-foreground">No team yet ({noTeam.length})</h3>
          <ul className="mt-3 divide-y divide-white/10 text-sm">
            {noTeam.map((m) => (
              <MemberRow key={m.userId} member={m} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function MemberRow({ member, leader }: { member: Participant; leader?: boolean }) {
  return (
    <li className="flex items-start gap-3 py-2.5">
      <Avatar name={member.name} className="size-8 text-xs" />
      <div className="min-w-0 flex-1">
        <p className="text-foreground">
          {member.name}
          {leader && <span className="ml-2 chamfer bg-brand-green/15 px-2 py-0.5 text-xs font-semibold text-brand-green">Leader</span>}
          {member.onUnstop && <span className="ml-2 text-xs text-brand-cyan">Unstop</span>}
        </p>
        <p className="break-all text-text-muted">
          {member.email} · {member.phone}
        </p>
        <p className="text-xs text-text-muted">
          {[member.college, member.branch, member.status, member.studyYear ? `year ${member.studyYear}` : null].filter(Boolean).join(" · ")}
        </p>
      </div>
    </li>
  );
}