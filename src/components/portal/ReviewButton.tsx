"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { startReview } from "@/app/admin/reviews/actions";
import { PacmanLoader } from "@/components/common/PacmanLoader";
import { FormMessage, SubmitButton, useFormAction } from "@/components/ui/form";

/** Starts or re-runs a team's review, and keeps the page fresh while it runs. */
export function ReviewButton({ teamId, running, done }: { teamId: string; running: boolean; done: boolean }) {
  const { state, pending, formProps } = useFormAction(startReview.bind(null, teamId));
  const router = useRouter();

  // While a review runs on the server, look again every few seconds
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => router.refresh(), 5000);
    return () => window.clearInterval(timer);
  }, [running, router]);

  if (running) return <PacmanLoader label="Reviewing the code" size="sm" />;
  return (
    <form {...formProps} className="flex flex-col items-start gap-2">
      <SubmitButton pending={pending} variant={done ? "secondary" : "primary"} className="!min-h-10 !px-4 !text-sm">
        {done ? "Run again" : "Run AI review"}
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
