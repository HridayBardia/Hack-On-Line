"use client";

import { useEffect, useState } from "react";

// The public pages are prerendered, so whether someone is signed in is asked once per page load
let request: Promise<boolean> | undefined;

function fetchSignedIn() {
  request ??= fetch("/api/auth/get-session", { credentials: "same-origin", cache: "no-store" })
    .then((response) => (response.ok ? response.json() : null))
    .then((session) => Boolean(session?.user))
    .catch(() => false);
  return request;
}

/** True once we know the visitor is signed in. False while checking and when signed out. */
export function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    fetchSignedIn().then((value) => active && setSignedIn(value));
    return () => {
      active = false;
    };
  }, []);
  return signedIn;
}
