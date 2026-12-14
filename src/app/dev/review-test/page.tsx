import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/portal/AppShell";
import { ReviewTester } from "./ReviewTester";

export const metadata: Metadata = { title: "Review test (local)", robots: { index: false } };

export const maxDuration = 300;

/** A local bench for the GitHub code review: no sign-in, no database. Not available in production. */
export default function ReviewTestPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <PageHeader title="Review test">Run the GitHub code review on any public repository. Nothing is saved. Local development only.</PageHeader>
      <ReviewTester />
    </main>
  );
}
