"use server";

import { revalidatePath } from "next/cache";
import { EVENT_START, submissionsOpen } from "@/lib/event";
import { README_MAX_BYTES } from "@/lib/judging";
import { saveSubmission } from "@/lib/server/judging";
import { publicRepoProblem } from "@/lib/server/review/github";
import { type FormState, liveUrlSchema, repoUrlSchema, teamNameSchema } from "@/lib/validation";
import { allow, type Rule } from "@/lib/server/ratelimit";
import { type CurrentUser, getProfile, getUser } from "@/lib/server/session";
import * as teamService from "@/lib/server/teams";

/** Every action checks the session itself: actions can be called without the page. */
async function run(
  rule: Rule,
  work: (user: CurrentUser) => Promise<FormState | void>,
): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  const profile = await getProfile(user.id);
  if (!profile) return { error: "Finish your registration first." };
  if (!(await allow(rule, user.id))) return { error: "Too many attempts. Try again later." };

  try {
    const result = await work(user);
    revalidatePath("/portal", "layout");
    return result ?? {};
  } catch (error) {
    if (error instanceof teamService.TeamError) return { error: error.message };
    console.error(error);
    return { error: "Something went wrong. Please try again." };
  }
}

export async function createTeam(_state: FormState, formData: FormData) {
  return run("form", async (user) => {
    const name = teamNameSchema.safeParse(formData.get("name") ?? "");
    if (!name.success) return { fieldErrors: { name: [name.error.issues[0].message] } };
    await teamService.createTeam(user.id, name.data);
  });
}

/** The project: README.md, live link and GitHub repo, accepted only between kickoff and code freeze. */
export async function submitProject(_state: FormState, formData: FormData) {
  return run("form", async (user) => {
    const now = Date.now();
    if (now < Date.parse(EVENT_START)) return { error: "Submissions open when hacking starts, 27 Feb at 9:00 AM IST." };
    if (!submissionsOpen(now)) return { error: "Submissions closed at code freeze." };

    const team = await teamService.getTeamView(user.id);
    if (!team) return { error: "Create or join a team first." };

    const liveUrl = liveUrlSchema.safeParse(String(formData.get("liveUrl") ?? ""));
    const repoUrl = repoUrlSchema.safeParse(String(formData.get("repoUrl") ?? ""));
    const fieldErrors: NonNullable<FormState["fieldErrors"]> = {};
    if (!liveUrl.success) fieldErrors.liveUrl = [liveUrl.error.issues[0].message];
    if (!repoUrl.success) fieldErrors.repoUrl = [repoUrl.error.issues[0].message];

    // The README is optional once one is in, so a team can fix only its links
    let readme: string | undefined;
    const file = formData.get("readme");
    if (file instanceof File && file.size > 0) {
      if (!/\.(md|markdown)$/i.test(file.name)) fieldErrors.readme = ["The file must be a .md file."];
      else if (file.size > README_MAX_BYTES) fieldErrors.readme = [`Keep the file under ${README_MAX_BYTES / 1000} KB.`];
      else {
        readme = (await file.text()).trim();
        if (!readme || readme.includes("\u0000")) fieldErrors.readme = ["That file is empty or is not plain text."];
      }
    }
    if (Object.keys(fieldErrors).length || !liveUrl.success || !repoUrl.success) return { error: "Check the highlighted fields.", fieldErrors };

    // Judges must be able to open it, so a private or missing repository is caught now, not at judging
    const repoProblem = await publicRepoProblem(repoUrl.data);
    if (repoProblem) return { error: "Check the highlighted fields.", fieldErrors: { repoUrl: [repoProblem] } };

    const saved = await saveSubmission(team.id, user.id, { readme, liveUrl: liveUrl.data, repoUrl: repoUrl.data });
    if (!saved) return { error: "Check the highlighted fields.", fieldErrors: { readme: ["Choose your README.md file."] } };
    return { message: readme ? "Project submitted. Judges will see this README and these links." : "Links updated." };
  });
}

export async function joinTeam(_state: FormState, formData: FormData) {
  return run("join", async (user) => {
    await teamService.joinByCode(user.id, String(formData.get("code") ?? ""));
  });
}

export async function leaveTeam() {
  return run("form", (user) => teamService.leaveTeam(user.id));
}

export async function removeMember(memberId: string) {
  return run("form", (user) => teamService.removeMember(user.id, memberId));
}

export async function resetCode() {
  return run("form", (user) => teamService.resetCode(user.id));
}
