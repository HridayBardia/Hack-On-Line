import { Check, CircleCheck, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { Markdown } from "@/components/portal/Markdown";
import { ProjectLinks } from "@/components/portal/ProjectLinks";
import { ReadmeUpload } from "@/components/portal/ReadmeUpload";
import { EVENT_START, submissionsOpen } from "@/lib/event";
import { formatDay, formatTime } from "@/lib/schedule";
import { getSubmission } from "@/lib/server/judging";
import { requireRegistered } from "@/lib/server/session";
import { getTeamView } from "@/lib/server/teams";

export const metadata: Metadata = { title: "Your project | Hack On-Line 2027", description: "Submit your team's README.md, live link and GitHub repository during the hackathon.", robots: { index: false } };

// The sections the prompt asks for, matched loosely against the README's headings
const SECTIONS = [
  { label: "Problem and track", match: /problem|track/i },
  { label: "Solution", match: /solution|what we built/i },
  { label: "Links", match: /link|demo|deploy/i },
  { label: "Working features", match: /feature/i },
  { label: "Architecture", match: /architect/i },
  { label: "Tech stack", match: /stack|built with/i },
  { label: "How to run it", match: /\brun\b|setup|install|getting started/i },
  { label: "Limits", match: /limit|error/i },
];

export default async function ProjectPage() {
  const { user } = await requireRegistered("/portal/project");
  const team = await getTeamView(user.id);
  const submission = team ? await getSubmission(team.id) : null;
  const uploadedAt = submission?.updatedAt.getTime();
  const now = new Date().getTime();
  const phase = submissionsOpen(now) ? "open" : now < Date.parse(EVENT_START) ? "before" : "closed";

  const headings = submission?.readme.split("\n").filter((line) => /^#{1,4}\s/.test(line)) ?? [];
  const checks = SECTIONS.map((s) => ({ ...s, found: headings.some((h) => s.match.test(h)) }));
  const found = checks.filter((c) => c.found).length;

  return (
    <>
      <PageHeader title="Your project">
        Submit your README.md, live link and GitHub repository. One submission per team, open from kickoff (27 Feb, 9:00 AM IST) until code freeze (28 Feb, 9:00 AM IST).
      </PageHeader>

      {!team ? (
        <Panel>
          <p className="text-text-muted">Create or join a team first. Each team uploads one README.</p>
          <Link href="/portal/team" className="btn btn-primary mt-5">Set up your team</Link>
        </Panel>
      ) : (
        <>
          <ReadmeUpload uploaded={!!submission} window={phase} liveUrl={submission?.liveUrl} repoUrl={submission?.repoUrl} />
          {submission && uploadedAt && (
            <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
              <Panel
                title="What judges will see"
                aside={
                  <span className="flex items-center gap-2 text-sm text-brand-green">
                    <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
                    Submitted {formatDay(uploadedAt)}, {formatTime(uploadedAt)} IST
                  </span>
                }
              >
                <div className="mb-5">
                  <ProjectLinks liveUrl={submission.liveUrl} repoUrl={submission.repoUrl} />
                </div>
                <div tabIndex={0} className="max-h-[32rem] overflow-y-auto pr-2">
                  <Markdown>{submission.readme}</Markdown>
                </div>
              </Panel>

              <Panel title="README check" tone={found === checks.length ? "go" : "info"}>
                <p className="font-display text-4xl font-bold text-foreground">
                  {found}<span className="text-lg text-text-muted"> of {checks.length} sections</span>
                </p>
                <ul className="mt-4 space-y-2">
                  {checks.map((c) => (
                    <li key={c.label} className={`flex items-center gap-3 text-sm ${c.found ? "text-foreground" : "text-text-muted"}`}>
                      <span className={`grid size-5 shrink-0 place-items-center ${c.found ? "bg-brand-green text-black" : "border border-white/20"}`}>
                        {c.found ? <Check className="size-3.5" aria-hidden="true" /> : <Minus className="size-3" aria-hidden="true" />}
                      </span>
                      {c.label}
                      <span className="sr-only">{c.found ? "found" : "missing"}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-text-muted">This only looks at your headings. It is a reminder, not a score.</p>
              </Panel>
            </div>
          )}
        </>
      )}
    </>
  );
}
