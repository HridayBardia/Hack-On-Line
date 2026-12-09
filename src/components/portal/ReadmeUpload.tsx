"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { uploadReadme } from "@/app/portal/actions";
import { FileDrop, FormMessage, SubmitButton, useFormAction } from "@/components/ui/form";
import { README_PROMPT } from "@/lib/judging";
import { Panel } from "./AppShell";

export function ReadmeUpload({ uploaded, open }: { uploaded: boolean; open: boolean }) {
  const { state, pending, formProps } = useFormAction(uploadReadme);
  const [copied, setCopied] = useState(false);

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

      <Panel title="2. Upload your README.md" tone={open ? "go" : undefined}>
        {open ? (
          <form {...formProps}>
            <p className="-mt-3 mb-4 text-sm text-text-muted">Uploading again replaces the earlier file.</p>
            <FileDrop id="readme" name="readme" aria-label="README.md file" prompt="README.md" accept=".md,.markdown,text/markdown" required />
            <FormMessage state={state} className="mt-3" />
            <SubmitButton pending={pending} className="mt-4 w-full">{uploaded ? "Replace README" : "Upload README"}</SubmitButton>
          </form>
        ) : (
          <p className="text-text-muted">Uploads closed at code freeze.</p>
        )}
      </Panel>
    </div>
  );
}
