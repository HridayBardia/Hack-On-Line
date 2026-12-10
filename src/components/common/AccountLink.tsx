"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSignedIn } from "@/hooks/useSignedIn";

/** "Register / Log in" for visitors, "Go to portal" once they are signed in. */
export function AccountLink({ className, children = "Register / Log in", portalLabel = "Go to portal" }: { className?: string; children?: ReactNode; portalLabel?: ReactNode }) {
  const signedIn = useSignedIn();
  return (
    <Link href={signedIn ? "/portal" : "/login"} className={className}>
      {signedIn ? portalLabel : children}
    </Link>
  );
}
