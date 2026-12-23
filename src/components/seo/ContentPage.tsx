import Link from "next/link";
import type { ReactNode } from "react";
import { AccountLink } from "@/components/common/AccountLink";
import { StatementNotice } from "@/components/common/StatementNotice";
import { CALENDAR_URL } from "@/lib/event";

/** Layout for the text pages. No scripts of its own, so they load fast. */
export function ContentPage({ crumb, parent, title, intro, updated, children }: { crumb: string; parent?: { name: string; path: string }; title: string; intro: string; updated?: string; children: ReactNode }) {
  // Same steps as the page's breadcrumb structured data
  const trail = [{ name: "Home", path: "/" }, ...(parent ? [parent] : [])];
  return (
    <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-8">
      <header className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
        <Link href="/" aria-label="Hack On-Line home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.webp" alt="Hack On-Line 2027" width={700} height={475} className="h-10 w-auto" />
        </Link>
        <AccountLink className="btn btn-primary" />
      </header>

      <main className="py-8">
        <nav aria-label="Breadcrumb" className="text-sm text-text-muted">
          {trail.map((step) => (
            <span key={step.path}>
              <Link href={step.path} className="text-brand-cyan underline underline-offset-4">{step.name}</Link>
              <span aria-hidden="true"> / </span>
            </span>
          ))}
          <span aria-current="page">{crumb}</span>
        </nav>
        <h1 className="mt-4 text-3xl sm:text-5xl leading-tight text-foreground text-balance">{title}</h1>
        <p className="mt-4 text-lg leading-relaxed text-foreground">{intro}</p>
        {updated && (
          <p className="mt-3 text-sm text-text-muted">
            By the Hack On-Line organisers. Last updated{" "}
            <time dateTime={updated}>{new Date(updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>.
          </p>
        )}
        <StatementNotice className="mt-6" />
        <div className="content-body">{children}</div>
      </main>

      <footer className="border-t border-white/10 pt-6 text-sm leading-relaxed text-text-muted">
        <p>
          Hack On-Line 2027 is a free, 24-hour online hackathon on 27–28 February 2027, for teams of 1 to 5, with prizes up to ₹15,000.{" "}
          <Link href="/login" className="text-brand-green underline underline-offset-4">Register</Link>
          {" · "}
          <a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" className="text-brand-cyan underline underline-offset-4">Add to calendar</a>
          {" · "}
          <Link href="/prizes" className="text-brand-cyan underline underline-offset-4">Prizes and rewards</Link>
          {" · "}
          <Link href="/privacy" className="text-brand-cyan underline underline-offset-4">Privacy</Link>
        </p>
        <p className="mt-3">
          <Link href="/" className="text-brand-green underline underline-offset-4">See the Hack On-Line 2027 event page</Link>
        </p>
      </footer>
    </div>
  );
}
