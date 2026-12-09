import { Download } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { AddJurorForm, AssignForm, EditSlot, RemindTeam, RemoveAssignment, RemoveJuror } from "@/components/portal/JudgingAdmin";
import { ROUNDS, roundName } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";
import { listAssignments, listJurors, listTeams, results } from "@/lib/server/judging";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Judging admin | Hack On-Line 2027", description: "Organiser view of jurors, judging slots and results.", robots: { index: false } };

const cell = "py-2 pr-4 align-top";
/** The value a datetime-local field wants, in IST. */
const istField = (date: Date) => new Date(date.getTime() + 5.5 * 3_600_000).toISOString().slice(0, 16);

export default async function JudgingAdminPage() {
  await requireAdmin();
  const [jurors, teams, assigned, standings] = await Promise.all([listJurors(), listTeams(), listAssignments(), results()]);

  return (
    <>
      <PageHeader title="Scoring">Add jurors, give them teams and times (edit any slot to give a team its own link), email teams, and follow the results.</PageHeader>

      <Panel title="Jurors">
        <AddJurorForm />
        <ul className="mt-4 divide-y divide-white/10">
          {jurors.map((j) => (
            <li key={j.email} className="flex flex-wrap items-center justify-between gap-3">
              <span className="py-2 text-sm break-all text-text-muted">
                <span className="text-foreground">{j.name}</span> · {j.email}
              </span>
              <RemoveJuror email={j.email} name={j.name} />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Assign teams and time slots" className="mt-5">
        <AssignForm jurors={jurors} teams={teams} />
      </Panel>

      <Panel title={`Slots (${assigned.length})`} className="mt-5">
        <div className="max-h-[32rem] overflow-auto">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="border-b border-white/10 text-text-muted">
              <tr>
                {["Time (IST)", "Round", "Team", "Juror", "Score", ""].map((h, i) => (
                  <th key={i} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-text-muted">
              {assigned.map((a) => (
                <tr key={a.id}>
                  <td className={`${cell} font-mono whitespace-nowrap`}>{formatDay(a.startsAt.getTime())}, {formatTime(a.startsAt.getTime())}</td>
                  <td className={cell}>{roundName(a.round)}</td>
                  <td className={`${cell} text-foreground`}>{a.team}</td>
                  <td className={cell}>
                    {a.juror}
                    <a href={a.meetingLink} target="_blank" rel="noopener noreferrer" className="block text-brand-cyan underline">Meeting</a>
                  </td>
                  <td className={cell}>
                    {a.total ?? "-"}
                    {a.feedback && <span className="block max-w-xs break-words">{a.feedback}</span>}
                  </td>
                  <td className={cell}>
                    <div className="flex flex-wrap items-start gap-x-4">
                      <EditSlot id={a.id} startsAtIst={istField(a.startsAt)} minutes={a.minutes} meetingLink={a.meetingLink} />
                      <RemindTeam id={a.id} />
                      <RemoveAssignment id={a.id} team={a.team} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Results"
        className="mt-5"
        aside={
          // A plain link: this downloads a file
          <a href="/admin/judging/export" className="inline-flex min-h-11 items-center gap-2 text-sm text-brand-cyan underline underline-offset-4">
            <Download className="size-4" aria-hidden="true" /> CSV
          </a>
        }
      >
        <p className="-mt-3 mb-3 text-sm text-text-muted">Out of 100. Each round averages its jurors; the last column averages the rounds scored so far.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b border-white/10 text-text-muted">
              <tr>
                {["Team", ...ROUNDS.map((r) => r.name), "Average"].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-text-muted">
              {standings.map((row) => (
                <tr key={row.team}>
                  <td className={`${cell} text-foreground`}>{row.team}</td>
                  {ROUNDS.map((r) => (
                    <td key={r.id} className={cell}>{row.perRound[r.id] ?? "-"}</td>
                  ))}
                  <td className={`${cell} font-semibold text-brand-green`}>
                    <div className="flex items-center gap-3">
                      <span className="w-10">{row.average}</span>
                      <span className="h-1.5 w-28 bg-white/8" aria-hidden="true">
                        <span className="block h-full bg-brand-green" style={{ width: `${row.average}%` }} />
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!standings.length && <p className="py-3 text-text-muted">No scores yet.</p>}
        </div>
      </Panel>
    </>
  );
}
