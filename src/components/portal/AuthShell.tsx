import Link from "next/link";
import type { ReactNode } from "react";
import { CommitGraphBackdrop } from "@/components/fx/CommitGraphBackdrop";
import { CursorFollower } from "@/components/fx/CursorFollower";
import { SignOutButton } from "./AuthButtons";

/** Sign-in, registration and invite pages: the website's live commit graph, brand on one side, task on the other. */
export function AuthShell({ aside, signedIn, children }: { aside?: ReactNode; signedIn?: boolean; children: ReactNode }) {
  return (
    <div className="relative min-h-dvh">
      <CommitGraphBackdrop />
      <CursorFollower />
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-5 sm:px-8">
        <header className="flex min-h-16 items-center justify-between gap-4 py-3">
          <Link href="/" className="inline-flex min-h-11 items-center text-sm text-text-muted hover:text-foreground">
            Back to the website
          </Link>
          {signedIn && <SignOutButton />}
        </header>
        <main className={`grid flex-1 content-center items-start gap-8 pb-12 ${aside ? "lg:grid-cols-[1fr_1.1fr] lg:gap-14" : ""}`}>
          {aside && <div className="lg:sticky lg:top-8">{aside}</div>}
          <div className="min-w-0">{children}</div>
        </main>
      </div>
    </div>
  );
}

export function BrandLogo({ className = "" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo.webp" alt="Hack On-Line" width={700} height={475} className={`h-auto ${className}`} />;
}
