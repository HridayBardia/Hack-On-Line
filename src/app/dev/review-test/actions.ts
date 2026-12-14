"use server";

import { notFound } from "next/navigation";
import { buildReport, type ReviewReport } from "@/lib/server/review";
import { ReviewError } from "@/lib/server/review/github";
import { repoUrlSchema } from "@/lib/validation";

export type TestState = {
  error?: string;
  result?: { report: ReviewReport; model: string; reviewedAt: Date; seconds: number };
};

/** Local testing only: reviews any public repository. Nothing is saved. */
export async function testReview(_state: TestState, formData: FormData): Promise<TestState> {
  // Server actions can be called directly, so the page's own check is not enough
  if (process.env.NODE_ENV !== "development") notFound();

  const url = repoUrlSchema.safeParse(formData.get("repo"));
  if (!url.success) return { error: url.error.issues[0].message };
  const readme = String(formData.get("readme") ?? "").trim();

  const started = Date.now();
  try {
    const { report, model } = await buildReport(url.data, readme || null);
    return { result: { report, model, reviewedAt: new Date(), seconds: Math.round((Date.now() - started) / 1000) } };
  } catch (error) {
    if (!(error instanceof ReviewError)) console.error("Test review failed", error);
    return { error: error instanceof ReviewError ? error.message : "The review failed. See the terminal for details." };
  }
}
