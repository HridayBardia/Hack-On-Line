"use client";

import { Check, Clock, Copy } from "lucide-react";
import { useState } from "react";
import { submitProject } from "@/app/portal/actions";
import { FileDrop, FormMessage, Input, SubmitButton, useFormAction } from "@/components/ui/form";
import { README_PROMPT } from "@/lib/judging";
import { Panel } from "./AppShell";
import { SubmissionGuide } from "./SubmissionGuide";

type Props = {
  /** Whether a README is already in, so the file becomes optional */
  uploaded: boolean;
  /** "before" kickoff, "open" while hacking, "closed" after code freeze */
  window: "before" | "open" | "closed";
  liveUrl?: string | null;
  repoUrl?: string | null;
};

export function ReadmeUpload({ uploaded, window: phase, liveUrl, repoUrl }: Props) {
  const { state, pending, formProps } = useFormAction(submitProject);
  const [copied, setCopied] = useState(false);
  const error = (name: string) => state.fieldErrors?.[name]?.[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(README_PROMPT);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy the prompt:", README_PROMPT);
    }
  };

  return (
    <>
    {phase !== "closed" && <SubmissionGuide />}
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Panel title="1. Copy this prompt">
        <p className="-mt-3 mb-4 text-sm text-text-muted">Paste it into your AI coding assistant inside your project, then check what it writes.</p>
        <div className="border border-white/10 bg-black/50">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 py-1.5 pr-1.5 pl-4">
            <span className="font-mono text-xs text-text-muted">readme-prompt.txt</span>
            <button type="button" onClick={copy} className="btn btn-primary !min-h-10 !px-4 !text-sm">
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copied" : "Copy prompt"}
            </button>
          </div>
          <pre tabIndex={0} aria-label="README prompt" className="max-h-80 overflow-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-text-muted">
            {README_PROMPT}
          </pre>
        </div>
      </Panel>

      <Panel title="2. Submit your project" tone={phase === "open" ? "go" : undefined}>
        {phase === "open" ? (
          <form {...formProps} className="space-y-4">
            <p className="-mt-3 text-sm text-text-muted">All three are required. Submitting again replaces what you sent before.</p>
            <Input
              label="Live link"
              name="liveUrl"
              type="url"
              inputMode="url"
              required
              maxLength={500}
              placeholder="https://your-app.vercel.app"
              defaultValue={liveUrl ?? ""}
              error={error("liveUrl")}
              hint="Your public deployment. Localhost links are not accepted."
            />
            <Input
              label="GitHub repository"
              name="repoUrl"
              required
              maxLength={300}
              placeholder="https://github.com/team/project"
              defaultValue={repoUrl ?? ""}
              error={error("repoUrl")}
              hint="Must be public. Paste the main link, like https://github.com/your-team/your-project. We check it opens when you submit."
            />
            <div>
              <p className="mb-1.5 text-sm font-medium text-foreground">
                README.md {uploaded && <span className="font-normal text-text-muted">(already uploaded; add a file only to replace it)</span>}
              </p>
              <FileDrop id="readme" name="readme" aria-label="README.md file" prompt="README.md" accept=".md,.markdown,text/markdown" required={!uploaded} />
              {error("readme") && <p className="mt-1.5 text-sm text-danger-soft">{error("readme")}</p>}
            </div>
            <FormMessage state={state} />
            <SubmitButton pending={pending} className="w-full">{uploaded ? "Update submission" : "Submit project"}</SubmitButton>
          </form>
        ) : phase === "before" ? (
          <div className="flex gap-3 text-text-muted">
            <Clock className="mt-0.5 size-5 shrink-0 text-brand-cyan" aria-hidden="true" />
            <p>
              Problem statements come out at <strong className="text-foreground">8:45 AM IST on 27 Feb</strong>. Submissions open when hacking starts, <strong className="text-foreground">27 Feb at 9:00 AM IST</strong>, and close at code freeze,{" "}
              <strong className="text-foreground">28 Feb at 9:00 AM IST</strong>. You will submit your README.md, your live link and your GitHub repository here.
            </p>
          </div>
        ) : (
          <p className="text-text-muted">Submissions closed at code freeze.</p>
        )}
      </Panel>
    </div>
    </>
  );
}
