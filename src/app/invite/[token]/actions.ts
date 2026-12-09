"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/validation";
import { allow } from "@/lib/server/ratelimit";
import { getProfile, getUser } from "@/lib/server/session";
import { acceptInvite, TeamError } from "@/lib/server/teams";

export async function accept(token: string): Promise<FormState> {
  const user = await getUser();
  if (!user || !(await getProfile(user.id))) return { error: "Sign in and register first." };
  if (!(await allow("join", user.id))) return { error: "Too many attempts. Wait a few minutes." };

  try {
    await acceptInvite(user, token);
  } catch (error) {
    if (error instanceof TeamError) return { error: error.message };
    throw error;
  }
  revalidatePath("/portal", "layout");
  redirect("/portal");
}
