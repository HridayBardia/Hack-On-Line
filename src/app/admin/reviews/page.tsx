import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/portal/AppShell";
import { CodeReviewReport } from "@/components/portal/CodeReviewReport";
import { ReviewButton } from "@/components/portal/ReviewButton";
import { formatDay, formatTime } from "@/lib/schedule";
import { getReview, listReviewOverview } from "@/lib/server/review";
import { requireAdmin } from "@/lib/server/session";

export const metadata: Metadata = { title: "Code reviews | Hack On-Line 2027", description: "AI-assisted code reviews of team repositories, for organisers.", robots: { index: false } };

// A review keeps running on the server after the button replies, for up to five minutes
export const maxDuration = 300;

const cell = "py-2.5 pr-4 align-top";

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  await requireAdmin();
  const query = await searchParams;
  const selected = typeof query.team === "string" ? query.team : null;
  const [overview, review] = await Promise.all([listReviewOverview(), selected ? getReview(selected) : Promise.resolve(null)]);
  const current = overview.find((t) => t.teamId === selected);

  return (
    <>
      <PageHeader title="Code reviews">
        Checks each team&apos;s GitHub repository for committed .env files and secrets, commits outside the hackathon, and code quality. Only organisers and the team&apos;s jurors see these.
      </PageHeader>

      <Panel title={`Submitted projects (${overview.length})`}>
        {overview.length === 0 ? (
          <p className="text-text-muted">No team has submitted a repository yet. Submissions open at kickoff.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <thead className="border-b border-white/10 text-text-muted">
                <tr>
                  {["Team", "Repository", "Review", "Flags", ""].map((h, i) => (
                    <th key={i} scope="col" className="py-2 pr-4 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-text-muted">
                {overview.map((t) => (
                  <tr key={t.teamId} className={t.teamId === selected ? "bg-white/6" : "hover:bg-white/4"}>
                    <td className={`${cell} text-foreground`}>
                      <Link href={`/admin/reviews?team=${t.teamId}`} className="underline underline-offset-4 hover:text-brand-cyan">{t.team}</Link>
                    </td>
                    <td className={`${cell} break-all`}>
                      {t.repoUrl ? (
                        <a href={t.repoUrl} target="_blank" rel="noopener noreferrer nofollow" className="text-brand-cyan underline">{t.repoUrl.replace("https://github.com/", "")}</a>
                      ) : (
                        "No repository yet"
                      )}
                    </td>
                    <td className={cell}>
                      {t.status === "done" && t.reviewedAt ? `Done ${formatDay(t.reviewedAt.getTime())}, ${formatTime(t.reviewedAt.getTime())}` : t.status === "running" ? "Running" : t.status === "failed" ? "Failed" : "Not run"}
                    </td>
                    <td className={cell}>
                      {t.status === "done" ? (
                        t.flags > 0 ? <span className="font-semibold text-danger-soft">{t.flags}{t.secretsFound ? " · secrets" : ""}</span> : <span className="text-brand-green">None</span>
                      ) : "-"}
                    </td>
                    <td className={cell}>
                      {t.repoUrl && <ReviewButton teamId={t.teamId} running={t.status === "running"} done={t.status === "done"} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {current && (
        <Panel title={`Review: ${current.team}`} className="mt-5">
          {!review ? (
            <p className="text-text-muted">No review yet. Run one from the list above.</p>
          ) : review.status === "running" ? (
            <p className="text-text-muted">The review is running. This page updates when it finishes.</p>
          ) : review.status === "failed" || !review.report ? (
            <p className="text-danger-soft">The review failed: {review.error ?? "unknown error"}</p>
          ) : (
            <CodeReviewReport report={review.report} model={review.model} reviewedAt={review.updatedAt} />
          )}
        </Panel>
      )}
    </>
  );
}
