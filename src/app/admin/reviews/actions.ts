"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/validation";
import { getJuror, getSubmissionStatus, jurorAssignedTo } from "@/lib/server/judging";
import { allow } from "@/lib/server/ratelimit";
import { markRunning, runReview } from "@/lib/server/review";
import { getUser, isAdmin } from "@/lib/server/session";

/**
 * Starts a code review of a team's repository. Organisers can review any team; jurors
 * only the teams assigned to them. Participants never reach this. The review runs after
 * the reply is sent, and the page checks back until it is done.
 */
export async function startReview(teamId: string): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  const allowed = isAdmin(user.email) || ((await getJuror(user.email)) !== null && (await jurorAssignedTo(user.email, teamId)));
  if (!allowed) return { error: "Not allowed." };
  if (!(await allow("form", user.id))) return { error: "Too many attempts. Wait a few minutes." };

  const submission = await getSubmissionStatus(teamId);
  if (!submission?.repoUrl) return { error: "This team has not submitted a GitHub repository yet." };
  if (!(await markRunning(teamId, submission.repoUrl, user.email))) return { error: "A review of this team is already running." };

  const repoUrl = submission.repoUrl;
  after(() => runReview(teamId, repoUrl));

  revalidatePath("/admin/reviews");
  revalidatePath("/jury", "layout");
  return { message: "Review started. This takes about a minute." };
}
