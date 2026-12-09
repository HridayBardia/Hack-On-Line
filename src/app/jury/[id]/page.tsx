import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { Avatar } from "@/components/portal/Avatar";
import { Markdown } from "@/components/portal/Markdown";
import { ScoreForm } from "@/components/portal/ScoreForm";
import { Slot } from "@/components/portal/Slot";
import { ROUNDS } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";
import { getJuror, getJurorAssignment } from "@/lib/server/judging";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Score a team | Hack On-Line 2027", description: "Read the team's README and record your scores.", robots: { index: false } };

export default async function ScorePage({ params }: PageProps<"/jury/[id]">) {
  const { id } = await params;
  const user = await requireUser("/jury");
  const juror = await getJuror(user.email);
  if (!juror) notFound();
  const assignment = await getJurorAssignment(id, user.email);
  if (!assignment) notFound();

  const round = ROUNDS.find((r) => r.id === assignment.round);
  const uploadedAt = assignment.submission?.updatedAt.getTime();

  return (
    <>
      <Link href="/jury" className="mb-2 inline-flex min-h-11 items-center gap-2 text-sm text-brand-cyan">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All your teams
      </Link>
      <PageHeader title={assignment.team}>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {assignment.members.map((m, i) => (
            <li key={`${m.name}-${i}`} className="flex items-center gap-2 text-sm">
              <Avatar name={m.name} className="size-8 text-xs" />
              <span>
                <span className="block text-foreground">{m.name}</span>
                {m.college && <span className="block text-xs">{m.college}</span>}
              </span>
            </li>
          ))}
        </ul>
      </PageHeader>

      <Panel tone="info">
        <Slot slot={assignment} />
        {round && <p className="mt-4 text-sm text-text-muted">{round.focus}</p>}
      </Panel>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <Panel title="README.md" className="xl:sticky xl:top-5">
          {assignment.submission && uploadedAt ? (
            <>
              <p className="-mt-3 mb-4 text-sm text-text-muted">
                Uploaded {formatDay(uploadedAt)}, {formatTime(uploadedAt)} IST
              </p>
              <div className="max-h-[70dvh] overflow-y-auto pr-2" tabIndex={0}>
                <Markdown>{assignment.submission.readme}</Markdown>
              </div>
            </>
          ) : (
            <p className="text-text-muted">This team has not uploaded a README yet.</p>
          )}
        </Panel>

        <ScoreForm assignmentId={assignment.id} saved={assignment.criteria} feedback={assignment.feedback} />
      </div>
    </>
  );
}
