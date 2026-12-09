import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { Avatar } from "@/components/portal/Avatar";
import { ImportForm } from "@/components/portal/ImportForm";
import { getCounts, listParticipants, listUnclaimed, PAGE_SIZE } from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Admin | Hack On-Line 2027", description: "Organiser view of participants, teams and Unstop imports.", robots: { index: false } };

const cell = "py-3 pr-4 align-top";

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const page = Math.max(1, Math.floor(Number(query.page)) || 1);

  const [counts, rows, unclaimed] = await Promise.all([getCounts(), listParticipants({ search, page }), listUnclaimed(50)]);
  const participants = rows.slice(0, PAGE_SIZE);
  const pageLink = (target: number) => `/admin?${new URLSearchParams({ ...(search && { q: search }), page: String(target) })}`;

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

      <Panel title="Participants" className="mt-5">
        <form action="/admin" className="flex gap-3">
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
                  <td className={`${cell} text-text-muted`}>{p.college ?? "-"}</td>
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
