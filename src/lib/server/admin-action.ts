import "server-only";
import { revalidatePath } from "next/cache";
import type { FormState } from "@/lib/validation";
import { type CurrentUser, getUser, isAdmin } from "./session";

/**
 * Runs an organiser action. Every admin server action goes through here, so the
 * "is this person an organiser?" check lives in one place and cannot be forgotten.
 */
export async function asAdmin(paths: string[], work: (admin: CurrentUser) => Promise<FormState | void>): Promise<FormState> {
  const user = await getUser();
  if (!user || !isAdmin(user.email)) return { error: "Not allowed." };
  const result = await work(user);
  for (const path of paths) revalidatePath(path);
  return result ?? {};
}
