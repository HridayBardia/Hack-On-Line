"use server";

import type { FormState } from "@/lib/validation";
import { asAdmin } from "@/lib/server/admin-action";
import * as announcements from "@/lib/server/announcements";

const refresh = ["/admin/announcements", "/portal", "/portal/announcements"];

export async function postAnnouncement(_state: FormState, formData: FormData) {
  return asAdmin(refresh, async (admin) => {
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "").trim();
    if (title.length < 3 || title.length > 150) return { error: "Give it a title of 3 to 150 characters." };
    if (body.length < 3 || body.length > 5000) return { error: "Write a message of up to 5000 characters." };

    await announcements.createAnnouncement({ title, body, pinned: formData.get("pinned") === "on", createdBy: admin.email });

    return { message: "Posted to the portal." };
  });
}

export async function togglePin(id: string, pinned: boolean) {
  return asAdmin(refresh, () => announcements.setPinned(id, pinned));
}

export async function removeAnnouncement(id: string) {
  return asAdmin(refresh, () => announcements.deleteAnnouncement(id));
}
