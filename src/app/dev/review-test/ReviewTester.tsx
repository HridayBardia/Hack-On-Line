"use client";

import { startTransition, useActionState } from "react";
import { PacmanLoader } from "@/components/common/PacmanLoader";
import { CodeReviewReport } from "@/components/portal/CodeReviewReport";
import { Input, SubmitButton } from "@/components/ui/form";
import { testReview, type TestState } from "./actions";

export function ReviewTester() {
  const [state, dispatch, pending] = useActionState(testReview, {} as TestState);

  return (
    <>
      <form
        className="panel space-y-4 p-5 sm:p-7"
        onSubmit={(event) => {
          // Submitting this way keeps the fields filled in between runs
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => dispatch(formData));
        }}
      >
        <Input label="GitHub repository" name="repo" placeholder="https://github.com/owner/repo" required />
        <div>
          <label htmlFor="readme" className="mb-1.5 block text-sm font-medium text-foreground">
            Submitted README <span className="font-normal text-text-muted">(optional, as a team would paste it)</span>
          </label>
          <textarea id="readme" name="readme" rows={5} className="w-full border border-white/12 bg-black/40 p-3.5 text-sm text-foreground focus:border-brand-cyan focus:outline-2 focus:outline-brand-cyan/30" />
        </div>
        <SubmitButton pending={pending}>Run review</SubmitButton>
      </form>

      <div className="panel mt-5 p-5 sm:p-7" aria-live="polite">
        {pending ? (
          <PacmanLoader label="Reviewing the code. This can take a few minutes" size="sm" />
        ) : state.error ? (
          <p className="text-danger-soft">{state.error}</p>
        ) : state.result ? (
          <>
            <p className="mb-4 text-sm text-text-muted">
              {state.result.report.repo.url.replace("https://github.com/", "")} · took {state.result.seconds}s
            </p>
            <CodeReviewReport report={state.result.report} model={state.result.model} reviewedAt={state.result.reviewedAt} />
            <details className="mt-6 text-xs text-text-muted">
              <summary className="cursor-pointer">Raw result (JSON)</summary>
              <pre className="mt-2 overflow-x-auto bg-black/40 p-3">{JSON.stringify(state.result.report, null, 2)}</pre>
            </details>
          </>
        ) : (
          <p className="text-text-muted">The report appears here, as judges will see it.</p>
        )}
      </div>
    </>
  );
}
