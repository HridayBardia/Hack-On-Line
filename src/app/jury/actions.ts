"use server";

import { revalidatePath } from "next/cache";
import { CRITERIA, MAX_SCORE, type Scores } from "@/lib/judging";
import type { FormState } from "@/lib/validation";
import { getJuror, getJurorAssignment, saveScore } from "@/lib/server/judging";
import { allow } from "@/lib/server/ratelimit";
import { getUser } from "@/lib/server/session";

export async function submitScore(assignmentId: string, _state: FormState, formData: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user || !(await getJuror(user.email))) return { error: "Not allowed." };
  if (!(await allow("form", user.id))) return { error: "Too many attempts. Wait a few minutes." };
  // A juror can only score teams assigned to them
  if (!(await getJurorAssignment(assignmentId, user.email))) return { error: "This team is no longer assigned to you." };

  const criteria: Scores = {};
  const fieldErrors: NonNullable<FormState["fieldErrors"]> = {};
  for (const criterion of CRITERIA) {
    const raw = String(formData.get(criterion.id) ?? "").trim();
    const value = Number(raw);
    if (!raw || !Number.isInteger(value) || value < 0 || value > MAX_SCORE) {
      fieldErrors[criterion.id] = [`Give a whole number from 0 to ${MAX_SCORE}.`];
    } else criteria[criterion.id] = value;
  }
  if (Object.keys(fieldErrors).length) return { error: "Score every criterion.", fieldErrors };

  const feedback = String(formData.get("feedback") ?? "").trim().slice(0, 4000);
  await saveScore(assignmentId, criteria, feedback || null);
  revalidatePath("/jury", "layout");
  return { message: "Score saved. You can change it any time before results are announced." };
}
