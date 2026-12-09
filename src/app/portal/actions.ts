"use server";

import { revalidatePath } from "next/cache";
import { EVENT_END, SITE_URL } from "@/lib/event";
import { README_MAX_BYTES } from "@/lib/judging";
import { saveSubmission } from "@/lib/server/judging";
import { emailSchema, type FormState, teamNameSchema } from "@/lib/validation";
import { sendInviteEmail } from "@/lib/server/mail";
import { allow, type Rule } from "@/lib/server/ratelimit";
import { type CurrentUser, getProfile, getUser } from "@/lib/server/session";
import * as teamService from "@/lib/server/teams";

/** Every action checks the session itself: actions can be called without the page. */
async function run(
  rule: Rule,
  work: (user: CurrentUser, fullName: string) => Promise<FormState | void>,
): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  const profile = await getProfile(user.id);
  if (!profile) return { error: "Finish your registration first." };
  if (!(await allow(rule, user.id))) return { error: "Too many attempts. Try again later." };

  try {
    const result = await work(user, profile.fullName);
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

export async function uploadReadme(_state: FormState, formData: FormData) {
  return run("form", async (user) => {
    if (Date.now() >= Date.parse(EVENT_END)) return { error: "Uploads closed at code freeze." };

    const team = await teamService.getTeamView(user.id);
    if (!team) return { error: "Create or join a team first." };

    const file = formData.get("readme");
    if (!(file instanceof File) || file.size === 0) return { error: "Choose your README.md file." };
    if (!/\.(md|markdown)$/i.test(file.name)) return { error: "The file must be a .md file." };
    if (file.size > README_MAX_BYTES) return { error: `Keep the file under ${README_MAX_BYTES / 1000} KB.` };

    const text = (await file.text()).trim();
    if (!text || text.includes("\u0000")) return { error: "That file is empty or is not plain text." };

    await saveSubmission(team.id, user.id, text);
    return { message: "README uploaded. Judges will see this version." };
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

export async function revokeInvite(inviteId: string) {
  return run("form", (user) => teamService.revokeInvite(user.id, inviteId));
}

export async function sendInvite(_state: FormState, formData: FormData) {
  return run("form", async (user, fullName) => {
    const email = emailSchema.safeParse(formData.get("email") ?? "");
    if (!email.success) return { fieldErrors: { email: [email.error.issues[0].message] } };
    if (email.data === user.email) return { fieldErrors: { email: ["That is your own address."] } };

    const current = await teamService.getTeamView(user.id);
    if (!current) return { error: "Create or join a team before inviting people." };
    const shareInstead = `Share your team code ${current.code} with them instead.`;

    // Checked before creating the invite: renewing it would break a link already sent
    const withinLimits =
      (await allow("invite", user.id)) &&
      (await allow("teamInvite", current.id)) &&
      (await allow("recipient", email.data)) &&
      (await allow("mailDaily", "all"));
    if (!withinLimits) return { error: `Today's email limit is reached. ${shareInstead}` };

    const { token, team } = await teamService.createInvite(user.id, email.data);

    // The link uses the configured address, never the request's Host header
    const base = (process.env.BETTER_AUTH_URL || SITE_URL).replace(/\/$/, "");
    try {
      await sendInviteEmail({
        to: email.data,
        teamName: team.name,
        inviterName: fullName,
        code: team.code,
        link: `${base}/invite/${token}`,
      });
    } catch (error) {
      console.error(error);
      return { error: `The email could not be sent. ${shareInstead}` };
    }
    return { message: `Invite sent to ${email.data}.` };
  });
}
