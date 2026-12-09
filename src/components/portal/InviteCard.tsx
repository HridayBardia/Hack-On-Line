"use client";

import { Check, Copy, Link2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * The one place to invite teammates: the team code and the join link, each a single tap to copy.
 * The link signs a teammate in, registers them and puts them in the team.
 */
export function InviteCard({ code, base, seatsLeft, className }: { code: string; base: string; seatsLeft: number; className?: string }) {
  const [copied, setCopied] = useState<"" | "code" | "link">("");
  const link = `${base}/register?code=${code}`;

  const copy = async (what: "code" | "link") => {
    const text = what === "code" ? code : link;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Some browsers block clipboard access: let the person copy by hand
      window.prompt("Copy this:", text);
    }
    setCopied(what);
    window.setTimeout(() => setCopied(""), 2000);
  };

  const message = `Join my team on Hack On-Line 2027! Open this link, sign in with Google and you are in: ${link} (or enter the team code ${code})`;

  return (
    <div className={cn("panel panel-go p-5 sm:p-7", className)}>
      <h2 className="text-2xl text-foreground sm:text-3xl">Invite your teammates</h2>
      <p className="mt-2 text-text-muted">
        {seatsLeft === 1 ? "1 seat is open." : `${seatsLeft} seats are open.`} Send them the link, or the code. That is all they need.
      </p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-foreground">Team code</p>
          <p className="chamfer bg-black/50 px-3 py-4 text-center font-mono text-3xl font-bold tracking-[0.18em] break-all text-brand-green">{code}</p>
          <button type="button" onClick={() => copy("code")} className="btn btn-primary mt-3 w-full">
            {copied === "code" ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied === "code" ? "Code copied" : "Copy code"}
          </button>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-foreground">Join link (has the code inside)</p>
          <input
            readOnly
            value={link}
            aria-label="Join link"
            onFocus={(event) => event.currentTarget.select()}
            className="min-h-14 w-full border border-white/12 bg-black/50 px-3 font-mono text-sm text-brand-cyan"
          />
          <button type="button" onClick={() => copy("link")} className="btn btn-secondary mt-3 w-full">
            {copied === "link" ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
            {copied === "link" ? "Link copied" : "Copy link"}
          </button>
        </div>
      </div>

      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-brand-cyan underline underline-offset-4"
      >
        <MessageCircle className="size-4" aria-hidden="true" />
        Share on WhatsApp
      </a>
      <p role="status" className="sr-only">{copied ? "Copied to clipboard" : ""}</p>
    </div>
  );
}
