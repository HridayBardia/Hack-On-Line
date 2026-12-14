"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { REGISTRATION_DEADLINE_TEXT, registrationOpen, TEAM_MAX, teamsOpen } from "@/lib/event";
import { type FormState, profileSchema, safeNext, teamNameSchema } from "@/lib/validation";
import { WHATSAPP_INVITE_COOKIE } from "@/lib/whatsapp";
import { getDb } from "@/lib/server/db";
import { allow } from "@/lib/server/ratelimit";
import { profiles, unstopRecords } from "@/lib/server/schema";
import { getProfile, getUser } from "@/lib/server/session";
import { createTeam, findTeamByCode, joinByCode, joinUnstopTeam, TeamError, teamNameTaken } from "@/lib/server/teams";

const fields = ["fullName", "phoneCode", "phone", "college", "branch", "status", "studyYear", "gradYear", "github"] as const;

/** Creates the registration, or updates it when one exists. */
export async function saveProfile(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) return { error: "Your session ended. Sign in again." };
  if (!(await allow("form", user.id))) return { error: "Too many attempts. Wait a few minutes." };

  const text = (name: string) => String(formData.get(name) ?? "");
  const parsed = profileSchema.safeParse(Object.fromEntries(fields.map((name) => [name, text(name)])));
  const existing = await getProfile(user.id);
  const consented = existing !== null || formData.get("consent") === "on";

  if (!parsed.success || !consented) {
    const fieldErrors: FormState["fieldErrors"] = parsed.success ? {} : parsed.error.flatten().fieldErrors;
    if (!consented) fieldErrors!.consent = ["Tick the box to register."];
    return { error: "Check the highlighted fields.", fieldErrors };
  }

  const db = getDb();
  if (existing) {
    await db.update(profiles).set(parsed.data).where(eq(profiles.userId, user.id));
    revalidatePath("/portal", "layout");
    return { message: "Saved." };
  }

  // People who registered on Unstop before the deadline can still finish here until hacking starts
  const [imported] = await db.select().from(unstopRecords).where(eq(unstopRecords.email, user.email)).limit(1);
  if (!registrationOpen() && !(imported && teamsOpen())) return { error: `Registration closed on ${REGISTRATION_DEADLINE_TEXT}.` };

  // Everyone chooses a team while registering. Check the choice before saving,
  // so a typo or a taken name can be fixed on this screen.
  const choice = text("teamChoice");
  const code = text("teamCode").trim();
  let teamName = "";
  if (choice === "join") {
    if (!code) return { error: "Check the highlighted fields.", fieldErrors: { teamCode: ["Enter the code your team leader sent you."] } };
    if (!(await allow("join", user.id))) return { error: "Too many team code attempts. Wait a few minutes." };
    const team = await findTeamByCode(code);
    const problem = !team ? "No team has that code." : team.memberCount >= TEAM_MAX ? "That team is full." : null;
    if (problem) return { error: "Check the highlighted fields.", fieldErrors: { teamCode: [problem] } };
  } else if (choice === "create") {
    const name = teamNameSchema.safeParse(text("teamName"));
    if (!name.success) return { error: "Check the highlighted fields.", fieldErrors: { teamName: [name.error.issues[0].message] } };
    if (await teamNameTaken(name.data)) return { error: "Check the highlighted fields.", fieldErrors: { teamName: ["That team name is taken. Try another."] } };
    teamName = name.data;
  } else if (!(choice === "unstop" && imported?.teamName)) {
    return { error: "Check the highlighted fields.", fieldErrors: { teamChoice: ["Choose to create a team or join one."] } };
  }

  await db.insert(profiles).values({ userId: user.id, ...parsed.data, consentAt: new Date() });

  const next = safeNext(formData.get("next"));
  let notice = "";
  try {
    if (choice === "join") await joinByCode(user.id, code);
    else if (choice === "create") await createTeam(user.id, teamName);
    else if (imported?.teamName) await joinUnstopTeam(user.id, imported.teamName);
  } catch (error) {
    if (!(error instanceof TeamError)) throw error;
    notice = "?notice=team"; // registered, but could not be added to the team
  }

  // The portal reads this to invite the new participant to the WhatsApp community
  (await cookies()).set(WHATSAPP_INVITE_COOKIE, "1", { path: "/", maxAge: 60 * 60 * 24, sameSite: "lax" });

  revalidatePath("/portal", "layout");
  redirect(notice ? `/portal${notice}` : next);
}
