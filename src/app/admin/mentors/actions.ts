"use server";

import { emailSchema, type FormState } from "@/lib/validation";
import { asAdmin } from "@/lib/server/admin-action";
import { listTeams } from "@/lib/server/judging";
import * as mentors from "@/lib/server/mentors";

const refresh = ["/admin/mentors", "/mentor", "/portal"];

export async function addMentor(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async () => {
    const email = emailSchema.safeParse(formData.get("email") ?? "");
    const name = String(formData.get("name") ?? "").trim().slice(0, 100);
    const rawLink = String(formData.get("meetingLink") ?? "").trim();
    const link = rawLink ? URL.parse(rawLink) : null;
    if (!email.success || !name) return { error: "Enter the mentor's name and a valid email." };
    if (rawLink && (link?.protocol !== "https:" || link.href.length > 500)) return { error: "The office-hours link must start with https://" };

    await mentors.addMentor(email.data, name, link?.href ?? null);
    return { message: `${name} can now sign in at /mentor with ${email.data}.` };
  });
}

export async function removeMentor(email: string) {
  return asAdmin(refresh, () => mentors.removeMentor(email));
}

/** Gives the ticked teams to one mentor. A team that already had a mentor moves to this one. */
export async function assignTeams(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async () => {
    const mentorEmail = String(formData.get("mentor") ?? "");
    const teamIds = formData.getAll("teams").map(String);
    if (!(await mentors.getMentor(mentorEmail))) return { error: "Choose a mentor." };
    if (!teamIds.length) return { error: "Tick at least one team." };

    const known = new Set((await listTeams()).map((t) => t.id));
    const { assigned, skipped } = await mentors.assignTeamsToMentor(mentorEmail, teamIds.filter((id) => known.has(id)));
    return { message: `Assigned ${assigned} team(s).${skipped ? ` Skipped ${skipped} where the mentor is a member.` : ""}` };
  });
}

export async function unassignTeam(teamId: string) {
  return asAdmin(refresh, () => mentors.unassignTeam(teamId));
}
