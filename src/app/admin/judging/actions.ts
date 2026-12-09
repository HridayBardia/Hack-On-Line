"use server";

import { ROUNDS, roundName } from "@/lib/judging";
import { formatDay, formatTime } from "@/lib/schedule";
import { emailSchema, type FormState } from "@/lib/validation";
import { asAdmin } from "@/lib/server/admin-action";
import * as judging from "@/lib/server/judging";
import { sendSlotEmail } from "@/lib/server/mail";

const refresh = ["/admin/judging", "/portal/judging", "/jury"];

/** The form's date field is entered in IST. */
const parseIst = (value: FormDataEntryValue | null) => new Date(`${String(value ?? "")}:00+05:30`);

function parseLink(value: FormDataEntryValue | null) {
  const link = URL.parse(String(value ?? "").trim());
  return link?.protocol === "https:" && link.href.length <= 500 ? link.href : null;
}

const validMinutes = (minutes: number) => Number.isInteger(minutes) && minutes >= 5 && minutes <= 180;

/** Emails the teams about their slots. Returns a sentence about how it went, or "" if nothing was sent. */
async function emailTeams(slots: { teamId: string; team: string; round: number; startsAt: Date; minutes: number; meetingLink: string }[], reminder = false) {
  const recipients = await judging.teamRecipients(slots.map((s) => s.teamId));
  let sent = 0;
  try {
    for (const slot of slots) {
      const to = recipients.get(slot.teamId) ?? [];
      if (!to.length) continue;
      const start = slot.startsAt.getTime();
      await sendSlotEmail({
        recipients: to,
        team: slot.team,
        round: roundName(slot.round),
        when: `${formatDay(start)}, ${formatTime(start)}`,
        minutes: slot.minutes,
        meetingLink: slot.meetingLink,
        reminder,
      });
      sent++;
    }
  } catch {
    return ` Emails stopped after ${sent} team(s): check the SMTP settings.`;
  }
  return ` Emailed ${sent} team(s).`;
}

const warningText = (warnings: string[]) => (warnings.length ? ` Heads up: ${[...new Set(warnings)].join(" ")}` : "");

export async function addJuror(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async () => {
    const email = emailSchema.safeParse(formData.get("email") ?? "");
    const name = String(formData.get("name") ?? "").trim().slice(0, 100);
    if (!email.success || !name) return { error: "Enter the juror's name and a valid email." };
    await judging.addJuror(email.data, name);
    return { message: `${name} can now sign in at /jury with ${email.data}.` };
  });
}

export async function removeJuror(email: string) {
  return asAdmin(refresh, () => judging.removeJuror(email));
}

export async function assignTeams(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async () => {
    const jurorEmail = String(formData.get("juror") ?? "");
    const round = Number(formData.get("round"));
    const teamIds = formData.getAll("teams").map(String);
    const minutes = Number(formData.get("minutes"));
    const startsAt = parseIst(formData.get("startsAt"));
    const meetingLink = parseLink(formData.get("meetingLink"));

    if (!(await judging.getJuror(jurorEmail))) return { error: "Choose a juror." };
    if (!ROUNDS.some((r) => r.id === round)) return { error: "Choose a round." };
    if (!teamIds.length) return { error: "Tick at least one team." };
    if (Number.isNaN(startsAt.getTime())) return { error: "Choose the first slot's date and time." };
    if (!validMinutes(minutes)) return { error: "Slot length must be 5 to 180 minutes." };
    if (!meetingLink) return { error: "Paste a meeting link that starts with https://" };

    const everyTeam = await judging.listTeams();
    const known = new Map(everyTeam.map((t) => [t.id, t.name]));
    const { assigned, skipped, written, warnings } = await judging.assignTeams({
      jurorEmail,
      round,
      teamIds: teamIds.filter((id) => known.has(id)),
      startsAt,
      minutes,
      meetingLink,
    });

    let mailed = "";
    if (formData.get("notify") === "on" && written.length) {
      const saved = await Promise.all(written.map((teamId) => judging.teamSlots(teamId).then((s) => ({ teamId, slot: s.find((x) => x.round === round) }))));
      mailed = await emailTeams(
        saved.flatMap(({ teamId, slot }) => (slot ? [{ teamId, team: known.get(teamId) ?? "", round, startsAt: slot.startsAt, minutes: slot.minutes, meetingLink: slot.meetingLink }] : [])),
      );
    }

    return {
      message: `Assigned ${assigned} team(s).${skipped ? ` Skipped ${skipped} where the juror is a member.` : ""}${mailed}${warningText(warnings)}`,
    };
  });
}

/** Moves one slot, or gives that team its own link. The score stays. */
export async function updateSlot(id: string, _state: FormState, formData: FormData) {
  return asAdmin(refresh, async () => {
    const startsAt = parseIst(formData.get("startsAt"));
    const minutes = Number(formData.get("minutes"));
    const meetingLink = parseLink(formData.get("meetingLink"));
    if (Number.isNaN(startsAt.getTime())) return { error: "Choose a date and time." };
    if (!validMinutes(minutes)) return { error: "Length must be 5 to 180 minutes." };
    if (!meetingLink) return { error: "The link must start with https://" };

    const result = await judging.updateSlot(id, { startsAt, minutes, meetingLink });
    if (!result) return { error: "That slot no longer exists." };

    const mailed = formData.get("notify") === "on" ? await emailTeams([result.slot]) : "";
    return { message: `Saved.${mailed}${warningText(result.warnings)}` };
  });
}

/** Emails a team its slot again. There is no scheduler, so organisers press this when a round is near. */
export async function remindTeam(id: string) {
  return asAdmin(refresh, async () => {
    const slot = await judging.getSlot(id);
    if (!slot) return { error: "That slot no longer exists." };
    return { message: (await emailTeams([slot], true)).trim() };
  });
}

export async function removeAssignment(id: string) {
  return asAdmin(refresh, () => judging.removeAssignment(id));
}
