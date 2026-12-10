import Link from "next/link";
import type { ReactNode } from "react";
import { CommitGraphBackdrop } from "@/components/fx/CommitGraphBackdrop";
import { CursorFollower } from "@/components/fx/CursorFollower";
import { cn } from "@/lib/utils";
import { SignOutButton } from "./AuthButtons";
import { Avatar } from "./Avatar";
import { NavLinks, type NavItem } from "./NavLinks";

const participant: NavItem[] = [
  { href: "/portal", label: "Home", icon: "home" },
  { href: "/portal/team", label: "Team", icon: "team" },
  { href: "/portal/project", label: "Project", icon: "project" },
  { href: "/portal/announcements", label: "News", icon: "news" },
  { href: "/portal/judging", label: "Judging", icon: "judging" },
  { href: "/portal/profile", label: "Profile", icon: "profile" },
];

const organiser: NavItem[] = [
  { href: "/admin", label: "Participants", icon: "people" },
  { href: "/admin/judging", label: "Scoring", icon: "scoring" },
  { href: "/admin/reviews", label: "Code reviews", icon: "review" },
  { href: "/admin/mentors", label: "Mentors", icon: "mentor" },
  { href: "/admin/announcements", label: "Post news", icon: "news" },
];

const jury: NavItem[] = [{ href: "/jury", label: "Your teams", icon: "jury" }];
const mentor: NavItem[] = [{ href: "/mentor", label: "Your teams", icon: "mentor" }];

/** The signed-in frame: the website's live commit graph, cursor and floating pill menu. */
export function AppShell({
  area = "participant",
  admin = false,
  user,
  children,
}: {
  area?: "participant" | "jury" | "mentor";
  admin?: boolean;
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const main = area === "jury" ? jury : area === "mentor" ? mentor : participant;
  const all = admin ? [...main, ...organiser] : main;

  return (
    <div className="relative min-h-dvh">
      <CommitGraphBackdrop />
      <CursorFollower />

      <header className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 lg:top-5">
        <div className="luxury-nav pointer-events-auto flex items-center gap-2 rounded-full py-1.5 pr-2 pl-4">
          <Link href="/" aria-label="Hack On-Line home" className="flex min-h-10 items-center gap-2 pr-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="" width={700} height={475} className="h-7 w-auto drop-shadow-[0_0_8px_rgba(39,246,87,0.5)]" />
            <span className="rounded-full border border-brand-green/20 bg-brand-green/10 px-2 py-0.5 font-mono text-[10px] text-brand-green">2027</span>
          </Link>
          <nav aria-label="Main" className="hidden items-center lg:flex">
            <span className="mx-2 h-4 w-px bg-white/15" />
            <NavLinks items={main} variant="pill" />
            {admin && (
              <>
                <span className="mx-2 h-4 w-px bg-white/15" />
                <NavLinks items={organiser} variant="pill" />
              </>
            )}
          </nav>
          <span className="mx-1 h-4 w-px bg-white/15" />
          <Avatar name={user.name} className="size-8 rounded-full text-xs [clip-path:none]" />
          <span className="sr-only">Signed in as {user.name}, {user.email}</span>
          <div className="px-1">
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pt-24 pb-28 sm:px-6 lg:pt-28 lg:pb-16">{children}</main>

      <nav aria-label="Main" className="luxury-nav fixed inset-x-2 bottom-2 z-40 overflow-hidden rounded-3xl pb-[env(safe-area-inset-bottom,0px)] lg:hidden">
        <NavLinks items={all} variant="tabs" />
      </nav>
    </div>
  );
}

export function PageHeader({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-4xl break-words text-foreground [text-shadow:0_2px_24px_#000] sm:text-5xl">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-text-muted sm:text-lg">{children}</div>}
      </div>
      {actions}
    </div>
  );
}

export function Panel({
  title,
  aside,
  tone,
  className,
  children,
}: {
  title?: string;
  aside?: ReactNode;
  tone?: "go" | "info";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("panel p-5 sm:p-7", tone && `panel-${tone}`, className)}>
      {title && (
        <div className="-mx-5 -mt-5 mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-white/10 bg-surface-raised/60 px-5 py-3 sm:-mx-7 sm:-mt-7 sm:px-7 sm:py-4">
          <h2 className="flex min-w-0 items-center gap-3 text-xl break-words text-foreground">
            <span aria-hidden="true" className="size-2.5 shrink-0 rotate-45 bg-brand-green shadow-[0_0_10px_#27f657]" />
            {title}
          </h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}
