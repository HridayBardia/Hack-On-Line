import { AlertTriangle, CheckCircle2, KeyRound, MessageCircleQuestion, ShieldAlert, Sparkles } from "lucide-react";
import type { ReviewReport } from "@/lib/server/review";
import { formatDay, formatTime } from "@/lib/schedule";

const RATINGS = [
  { id: "structure", label: "Structure" },
  { id: "readability", label: "Readability" },
  { id: "error_handling", label: "Error handling" },
  { id: "testing", label: "Testing" },
  { id: "security", label: "Security" },
] as const;

const when = (iso: string | null) => (iso ? `${formatDay(Date.parse(iso))}, ${formatTime(Date.parse(iso))} IST` : "unknown");

/** Everything judges and organisers should notice first. */
function redFlags(report: ReviewReport) {
  const flags: { text: string; detail?: string }[] = [];
  for (const env of report.secrets.envFiles) {
    flags.push({
      text: `Environment file committed: ${env.path}`,
      detail: env.keys.length ? `${env.filled} of ${env.keys.length} keys have values: ${env.keys.slice(0, 12).join(", ")}${env.keys.length > 12 ? "…" : ""}` : undefined,
    });
  }
  for (const path of report.secrets.keyFiles) flags.push({ text: `Credential file committed: ${path}` });
  if (report.secrets.findings.length) flags.push({ text: `${report.secrets.findings.length} secret-looking value${report.secrets.findings.length === 1 ? "" : "s"} in the code (listed below)` });
  if (report.commits.beforeKickoff > 0) flags.push({ text: `${report.commits.beforeKickoff} commit${report.commits.beforeKickoff === 1 ? "" : "s"} dated before kickoff`, detail: `First commit: ${when(report.commits.first)}. Commit dates can be edited, so ask the team.` });
  if (report.commits.afterFreeze > 0) flags.push({ text: `${report.commits.afterFreeze} commit${report.commits.afterFreeze === 1 ? "" : "s"} after code freeze` });
  if (report.structure.generatedCommitted.length) flags.push({ text: `Generated folders committed: ${report.structure.generatedCommitted.join(", ")}` });
  if (report.ai?.injection_attempt) flags.push({ text: "The repository contains text aimed at the AI reviewer", detail: "Read the AI part of this review with extra care." });
  return flags;
}

/** A team's code review, for organisers and jurors. Participants never see this. */
export function CodeReviewReport({ report, model, reviewedAt }: { report: ReviewReport; model: string | null; reviewedAt: Date }) {
  const flags = redFlags(report);
  const ai = report.ai;
  const s = report.structure;

  return (
    <div className="space-y-6 text-sm">
      <p className="text-text-muted">
        Commit <a href={`${report.repo.url}/tree/${report.repo.sha}`} target="_blank" rel="noopener noreferrer nofollow" className="font-mono text-brand-cyan underline">{report.repo.sha.slice(0, 7)}</a> on {report.repo.branch} · reviewed{" "}
        {formatDay(reviewedAt.getTime())}, {formatTime(reviewedAt.getTime())} IST{model ? ` · ${model}` : ""}
      </p>

      {/* Red flags first */}
      {flags.length > 0 ? (
        <div className="border border-danger/40 bg-danger/5 p-4">
          <p className="flex items-center gap-2 font-semibold text-danger-soft">
            <ShieldAlert className="size-4" aria-hidden="true" /> Check these
          </p>
          <ul className="mt-2 space-y-1.5">
            {flags.map((flag) => (
              <li key={flag.text} className="text-foreground">
                {flag.text}
                {flag.detail && <span className="block text-xs text-text-muted">{flag.detail}</span>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="flex items-center gap-2 border border-brand-green/30 bg-brand-green/5 p-3 text-brand-green-soft">
          <CheckCircle2 className="size-4" aria-hidden="true" /> No committed secrets, no commits outside the hackathon window, no generated folders committed.
        </p>
      )}

      {report.secrets.findings.length > 0 && (
        <section>
          <h3 className="flex items-center gap-2 text-base text-foreground"><KeyRound className="size-4" aria-hidden="true" /> Secret-looking values</h3>
          <p className="mt-1 text-xs text-text-muted">Shown masked. These were removed before any code was sent to the AI.</p>
          <ul className="mt-2 divide-y divide-white/10 font-mono text-xs">
            {report.secrets.findings.map((f) => (
              <li key={`${f.path}:${f.line}`} className="py-1.5 break-all text-text-muted">
                <span className="text-foreground">{f.path}:{f.line}</span> · {f.kind} · {f.preview}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* AI review */}
      {ai ? (
        <>
          <section>
            <h3 className="flex items-center gap-2 text-base text-foreground"><Sparkles className="size-4 text-brand-cyan" aria-hidden="true" /> What the code does</h3>
            <p className="mt-1 leading-relaxed text-text-muted">{ai.summary}</p>
            {ai.stack.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {ai.stack.map((item) => <li key={item} className="chamfer bg-white/6 px-2.5 py-1 text-xs text-foreground">{item}</li>)}
              </ul>
            )}
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section>
              <h3 className="text-base text-foreground">Architecture</h3>
              <p className="mt-1 leading-relaxed text-text-muted">{ai.architecture}</p>
            </section>
            <section>
              <h3 className="text-base text-foreground">Does it match the README?</h3>
              <p className="mt-1 leading-relaxed text-text-muted">{ai.readme_match}</p>
            </section>
          </div>

          <section>
            <h3 className="text-base text-foreground">Code quality</h3>
            <ul className="mt-2 space-y-2.5">
              {RATINGS.map(({ id, label }) => {
                const r = ai.ratings[id];
                return (
                  <li key={id} className="grid gap-x-3 sm:grid-cols-[8rem_7rem_1fr] sm:items-center">
                    <span className="text-foreground">{label}</span>
                    <span aria-label={`${r.score} out of 5`} className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`h-2 flex-1 ${n <= r.score ? (r.score >= 4 ? "bg-brand-green" : r.score >= 3 ? "bg-brand-cyan" : "bg-danger") : "bg-white/10"}`} />
                      ))}
                    </span>
                    <span className="text-xs text-text-muted">{r.note}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid gap-5 md:grid-cols-2">
            <section>
              <h3 className="text-base text-foreground">Strengths</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-text-muted">{ai.strengths.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
            <section>
              <h3 className="flex items-center gap-2 text-base text-foreground"><AlertTriangle className="size-4 text-danger-soft" aria-hidden="true" /> Concerns</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-text-muted">{ai.concerns.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          </div>

          {ai.security_notes.length > 0 && (
            <section>
              <h3 className="text-base text-foreground">Security notes</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-text-muted">{ai.security_notes.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          )}

          {ai.originality && (
            <section>
              <h3 className="text-base text-foreground">Originality</h3>
              <p className="mt-1 leading-relaxed text-text-muted">{ai.originality}</p>
            </section>
          )}

          {ai.questions_for_team.length > 0 && (
            <section className="border border-brand-cyan/30 bg-brand-cyan/5 p-4">
              <h3 className="flex items-center gap-2 text-base text-foreground"><MessageCircleQuestion className="size-4 text-brand-cyan" aria-hidden="true" /> Ask the team</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-text-muted">{ai.questions_for_team.map((x) => <li key={x}>{x}</li>)}</ol>
            </section>
          )}
        </>
      ) : (
        <p className="border border-white/10 bg-white/4 p-3 text-text-muted">AI review unavailable: {report.aiError ?? "no reply"}. The automatic checks on this page are complete.</p>
      )}

      {/* Structure, from the file list */}
      <section>
        <h3 className="text-base text-foreground">Repository</h3>
        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
          {[
            ["Files", s.files + (s.truncated ? "+" : "")],
            ["Source files", s.sourceFiles],
            ["Commits", report.commits.total],
            ["Files read by AI", report.filesRead],
            ["Tests", s.hasTests ? "Yes" : "None found"],
            ["CI", s.hasCi ? "Yes" : "No"],
            ["Linter", s.hasLinter ? "Yes" : "No"],
            [".env ignored", report.secrets.gitignoreCoversEnv ? "Yes" : "No"],
          ].map(([label, value]) => (
            <div key={String(label)} className="bg-white/4 p-2">
              <dt className="text-text-muted">{label}</dt>
              <dd className="font-mono text-foreground">{value}</dd>
            </div>
          ))}
        </dl>
        {s.languages.length > 0 && <p className="mt-2 text-xs text-text-muted">Languages: {s.languages.map((l) => `${l.name} (${l.files})`).join(", ")}</p>}
        <p className="mt-1 text-xs text-text-muted">First commit {when(report.commits.first)} · last commit {when(report.commits.last)}</p>
      </section>

      <p className="text-xs text-text-muted">
        AI-written from a part of the code. Use it to prepare questions, not as a score. The secret and commit checks are done by our own code.
      </p>
    </div>
  );
}
