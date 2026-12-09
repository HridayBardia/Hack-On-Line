"use server";

import { SITE_URL } from "@/lib/event";
import type { FormState } from "@/lib/validation";
import { asAdmin } from "@/lib/server/admin-action";
import * as announcements from "@/lib/server/announcements";
import { sendAnnouncementEmail } from "@/lib/server/mail";

const refresh = ["/admin/announcements", "/portal", "/portal/announcements"];

// Gmail allows about 500 recipients a day, and invites share that allowance
const MAX_EMAIL_RECIPIENTS = 400;

export async function postAnnouncement(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async (admin) => {
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    if (title.length < 3 || title.length > 150) return { error: "Give it a title of 3 to 150 characters." };
    if (body.length < 3 || body.length > 5000) return { error: "Write a message of up to 5000 characters." };

    await announcements.createAnnouncement({ title, body, pinned: formData.get("pinned") === "on", createdBy: admin.email });

    if (formData.get("email") !== "on") return { message: "Posted to the portal." };

    const recipients = await announcements.registeredEmails();
    if (recipients.length > MAX_EMAIL_RECIPIENTS) {
      return { message: `Posted to the portal, but not emailed: ${recipients.length} people is over the ${MAX_EMAIL_RECIPIENTS} a day limit.` };
    }
    try {
      await sendAnnouncementEmail(recipients, title, body, `${SITE_URL}/portal/announcements`);
    } catch {
      return { message: "Posted to the portal, but the email could not be sent. Check the SMTP settings." };
    }
    return { message: `Posted to the portal and emailed ${recipients.length} people.` };
  });
}

export async function togglePin(id: string, pinned: boolean) {
  return asAdmin(refresh, () => announcements.setPinned(id, pinned));
}

export async function removeAnnouncement(id: string) {
  return asAdmin(refresh, () => announcements.deleteAnnouncement(id));
}
