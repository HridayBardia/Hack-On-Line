"use client";

import { ClipboardList, FileText, Gavel, GraduationCap, House, Megaphone, ScanSearch, UserRound, Users, UsersRound, Video } from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { RollText } from "@/components/fx/RollText";
import { cn } from "@/lib/utils";

const icons = { home: House, team: Users, project: FileText, judging: Video, profile: UserRound, people: UsersRound, scoring: ClipboardList, jury: Gavel, news: Megaphone, mentor: GraduationCap, review: ScanSearch };

export type NavItem = { href: string; label: string; icon: keyof typeof icons };

/** The website's floating pill menu on wide screens, a floating tab bar on phones. */
export function NavLinks({ items, variant }: { items: NavItem[]; variant: "pill" | "tabs" }) {
  const pathname = usePathname();
  const [hovered, setHovered] = useState<string | null>(null);
  // The longest matching address wins, so "/portal" is not lit on "/portal/team"
  const current = items
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <MotionConfig reducedMotion="user">
      <ul className={variant === "pill" ? "flex items-center gap-0.5" : "flex overflow-x-auto"}>
        {items.map((item) => {
          const Icon = icons[item.icon];
          const active = item.href === current;
          return (
            <li key={item.href} className={variant === "tabs" ? "min-w-[4.25rem] flex-1" : undefined}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHovered(item.href)}
                onMouseLeave={() => setHovered(null)}
                className={cn(
                  "transition-colors",
                  variant === "pill"
                    ? "roll-trigger relative z-10 flex min-h-10 items-center px-3.5 text-[13px] font-medium whitespace-nowrap"
                    : "flex min-h-15 flex-col items-center justify-center gap-1 text-[11px]",
                  active ? (variant === "pill" ? "font-semibold text-white" : "text-brand-green") : "text-zinc-400 hover:text-white",
                )}
              >
                {variant === "pill" ? (
                  <>
                    {(hovered ?? current) === item.href && (
                      <motion.span layoutId="portal-pill" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="nav-pill-active absolute inset-0 -z-10" />
                    )}
                    <RollText text={item.label} />
                  </>
                ) : (
                  <>
                    <Icon className="size-5" aria-hidden="true" />
                    {item.label}
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </MotionConfig>
  );
}
