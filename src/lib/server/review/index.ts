import "server-only";
import { desc, eq } from "drizzle-orm";
import { EVENT_END, EVENT_START } from "@/lib/event";
import {
  describeStructure,
  findSecrets,
  gitignoreCoversEnv,
  isEnvFile,
  isGenerated,
  isKeyFile,
  pickFiles,
  readEnvFile,
  redactSecrets,
  type EnvFile,
  type SecretFinding,
  type Structure,
} from "@/lib/review/scan";
import { getDb } from "../db";
import { codeReviews, submissions, teams } from "../schema";
import { aiReview, reviewModel, type AiReview } from "./ai";
import { readFiles, ReviewError, snapshot } from "./github";

// Callers check that the person is an organiser, or a juror assigned to the team.

/** Text sent to the AI is capped, to bound cost and fit smaller models */
const AI_BUDGET = 70_000;
const PER_FILE = 9_000;
/** A review still "running" after this long has died with its server, so it can start again */
export const STALE_MS = 8 * 60_000;

export type ReviewReport = {
  repo: { url: string; branch: string; sha: string };
  commits: { total: number; first: string | null; last: string | null; beforeKickoff: number; afterFreeze: number };
  structure: Structure & { truncated: boolean };
  secrets: { envFiles: EnvFile[]; keyFiles: string[]; findings: SecretFinding[]; gitignoreCoversEnv: boolean };
  filesRead: number;
  ai: AiReview | null;
  aiError: string | null;
};

/** Every team that submitted a repository, with its review if there is one, newest submission first. */
export async function listReviewOverview() {
  const rows = await getDb()
    .select({
      teamId: teams.id,
      team: teams.name,
      repoUrl: submissions.repoUrl,
      liveUrl: submissions.liveUrl,
      submittedAt: submissions.updatedAt,
      status: codeReviews.status,
      reviewedAt: codeReviews.updatedAt,
      commitSha: codeReviews.commitSha,
      report: codeReviews.report,
    })
    .from(submissions)
    .innerJoin(teams, eq(teams.id, submissions.teamId))
    .leftJoin(codeReviews, eq(codeReviews.teamId, submissions.teamId))
    .orderBy(desc(submissions.updatedAt));
  return rows.map((row) => {
    const report = row.report as ReviewReport | null;
    const stale = row.status === "running" && row.reviewedAt && Date.now() - row.reviewedAt.getTime() > STALE_MS;
    const flags = report
      ? report.secrets.envFiles.length + report.secrets.keyFiles.length + (report.secrets.findings.length ? 1 : 0) + (report.commits.beforeKickoff ? 1 : 0) + (report.commits.afterFreeze ? 1 : 0) + (report.ai?.injection_attempt ? 1 : 0)
      : 0;
    return { ...row, report: undefined, status: stale ? "failed" : row.status, flags, secretsFound: report ? report.secrets.envFiles.length + report.secrets.keyFiles.length + report.secrets.findings.length > 0 : false };
  });
}

export async function getReview(teamId: string) {
  const [row] = await getDb().select().from(codeReviews).where(eq(codeReviews.teamId, teamId)).limit(1);
  if (!row) return null;
  const stale = row.status === "running" && Date.now() - row.updatedAt.getTime() > STALE_MS;
  return { ...row, status: stale ? "failed" : row.status, error: stale ? "The review stopped before finishing. Run it again." : row.error, report: row.report as ReviewReport | null };
}

/** Marks a review as running. Returns false if one is already running for this team. */
export async function markRunning(teamId: string, repoUrl: string, requestedBy: string) {
  const current = await getReview(teamId);
  if (current?.status === "running") return false;
  const values = { status: "running", repoUrl, requestedBy, error: null, updatedAt: new Date() };
  await getDb()
    .insert(codeReviews)
    .values({ teamId, ...values })
    .onDuplicateKeyUpdate({ set: values });
  return true;
}

async function finish(teamId: string, set: Partial<typeof codeReviews.$inferInsert>) {
  await getDb().update(codeReviews).set({ ...set, updatedAt: new Date() }).where(eq(codeReviews.teamId, teamId));
}

/** Reads a repository and reviews it, without saving anything. Throws if GitHub can't be read. */
export async function buildReport(repoUrl: string, readme: string | null) {
  const snap = await snapshot(repoUrl);
  const tree = snap.tree;

  // Our own checks first: these never depend on the AI
  const envPaths = tree.filter((f) => isEnvFile(f.path) && !isGenerated(f.path)).map((f) => f.path).slice(0, 10);
  const keyFiles = tree.filter((f) => isKeyFile(f.path) && !isGenerated(f.path)).map((f) => f.path).slice(0, 20);
  const chosen = pickFiles(tree);
  const readmePath = tree.find((f) => /^readme\.md$/i.test(f.path))?.path;
  const files = await readFiles(snap, [...new Set([...envPaths, ".gitignore", ...(readmePath ? [readmePath] : []), ...chosen.map((f) => f.path)])]);

  const envFiles = envPaths.flatMap((path) => (files.has(path) ? [readEnvFile(path, files.get(path)!)] : [{ path, keys: [], filled: 0 }]));
  const findings = [...files]
    .filter(([path]) => !isEnvFile(path))
    .flatMap(([path, text]) => findSecrets(path, text))
    .slice(0, 50);
  const kickoff = Date.parse(EVENT_START);
  const freeze = Date.parse(EVENT_END);
  const report: ReviewReport = {
    repo: { url: repoUrl, branch: snap.branch, sha: snap.sha },
    commits: {
      total: snap.commits.total,
      first: snap.commits.first,
      last: snap.commits.last,
      beforeKickoff: snap.commits.dates.filter((d) => Date.parse(d) < kickoff).length,
      afterFreeze: snap.commits.dates.filter((d) => Date.parse(d) >= freeze).length,
    },
    structure: { ...describeStructure(tree), truncated: snap.truncated },
    secrets: { envFiles, keyFiles, findings, gitignoreCoversEnv: gitignoreCoversEnv(files.get(".gitignore") ?? null) },
    filesRead: 0,
    ai: null,
    aiError: null,
  };

  // The snapshot the AI reads: file list, then file contents, secrets removed, within the budget
  const listing = tree.filter((f) => !isGenerated(f.path)).slice(0, 500).map((f) => f.path).join("\n");
  let repository = `## File list (${tree.length} files${snap.truncated ? ", list cut short by GitHub" : ""})\n${listing}\n`;
  if (readme) repository += `\n## README the team submitted\n${redactSecrets(readme.slice(0, 8_000))}\n`;
  for (const file of chosen) {
    const text = files.get(file.path);
    if (text === undefined) continue;
    const block = `\n## File: ${file.path}\n${redactSecrets(text.slice(0, PER_FILE))}${text.length > PER_FILE ? "\n[... file cut short ...]" : ""}\n`;
    if (repository.length + block.length > AI_BUDGET) continue;
    repository += block;
    report.filesRead++;
  }

  const facts = [
    "## Facts from our automatic checks",
    `Repository: ${repoUrl} (branch ${snap.branch}, commit ${snap.sha.slice(0, 7)})`,
    `Commits: ${report.commits.total}; first ${report.commits.first ?? "unknown"}; last ${report.commits.last ?? "unknown"}`,
    `Hackathon window: ${EVENT_START} to ${EVENT_END}. Commits dated before kickoff: ${report.commits.beforeKickoff}. After code freeze: ${report.commits.afterFreeze}.`,
    `Environment files committed: ${envFiles.length ? envFiles.map((e) => e.path).join(", ") : "none"}`,
    `Secret-looking values found: ${findings.length}`,
    `Generated folders committed: ${report.structure.generatedCommitted.join(", ") || "none"}`,
    `Tests: ${report.structure.hasTests ? "yes" : "none found"}; CI: ${report.structure.hasCi ? "yes" : "no"}; linter config: ${report.structure.hasLinter ? "yes" : "no"}`,
  ].join("\n");

  let model = reviewModel();
  try {
    const result = await aiReview(facts, repository);
    report.ai = result.review;
    model = result.model;
  } catch (error) {
    report.aiError = error instanceof ReviewError ? error.message : "The AI review failed. The automatic checks below are complete.";
    if (!(error instanceof ReviewError)) console.error("AI review failed", error);
  }

  return { report, model };
}

/** Runs the whole review and stores the result. Never throws: failures are saved on the row. */
export async function runReview(teamId: string, repoUrl: string) {
  try {
    const [submission] = await getDb().select({ readme: submissions.readme }).from(submissions).where(eq(submissions.teamId, teamId)).limit(1);
    const { report, model } = await buildReport(repoUrl, submission?.readme ?? null);
    await finish(teamId, { status: "done", commitSha: report.repo.sha, report, model, error: null });
  } catch (error) {
    if (!(error instanceof ReviewError)) console.error("Code review failed", error);
    await finish(teamId, { status: "failed", error: error instanceof ReviewError ? error.message : "Something went wrong while reviewing. Try again." });
  }
}
