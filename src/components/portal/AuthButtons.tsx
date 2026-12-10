"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";
import { PacmanLoader } from "@/components/common/PacmanLoader";
import { authClient } from "@/lib/auth-client";
import { googleIdToken } from "@/lib/google-popup";

export function GoogleButton({ next }: { next: string }) {
  const [pending, setPending] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [failed, setFailed] = useState("");

  const signIn = async () => {
    setPending(true);
    setFailed("");
    try {
      const idToken = await googleIdToken();
      // Google is done; checking the account and loading the portal takes a moment more
      setSigningIn(true);
      const { error } = await authClient.$fetch("/sign-in/firebase", { method: "POST", body: { idToken } });
      if (error) throw new Error("Sign-in refused");
      // A full load, so the server sees the new session cookie
      window.location.assign(next);
    } catch (error) {
      const code = (error as { code?: string }).code;
      // Closing the Google window is a choice, not a fault
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setFailed(
          code === "auth/popup-blocked" ? "Your browser blocked the Google window. Allow pop-ups for this site and try again."
            : code === "auth/unauthorized-domain" ? "Google sign-in is not set up for this address yet."
              : "Google sign-in did not finish. Try again.",
        );
      }
      setSigningIn(false);
      setPending(false);
    }
  };

  return (
    <>
      {signingIn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-sm">
          <PacmanLoader label="Signing you in" size="lg" />
        </div>
      )}
      <button type="button" onClick={signIn} disabled={pending} className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-60">
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" fill="currentColor">
          <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
        </svg>
        {pending ? "Opening Google…" : "Continue with Google"}
      </button>
      {failed && <p role="alert" className="mt-3 text-sm text-danger-soft">{failed}</p>}
    </>
  );
}

export function SignOutButton() {
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await authClient.signOut();
        // A full reload, so no signed-in page stays cached in the browser
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/");
      }}
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-text-muted transition-colors hover:text-foreground"
    >
      <LogOut className="size-4" aria-hidden="true" />
      <span className="max-xl:sr-only">Sign out</span>
    </button>
  );
}
