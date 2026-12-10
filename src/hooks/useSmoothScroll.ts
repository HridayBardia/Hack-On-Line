"use client";
import { useEffect } from "react";

/**
 * Starts the home page at the top on every load. Scrolling itself is the browser's own:
 * a JavaScript smooth-scroll layer made the page feel slow to respond, and links
 * still glide because <html> has scroll-behavior: smooth.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";

    const resetToTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      if (window.location.hash) window.history.replaceState(null, "", window.location.pathname);
    };

    resetToTop();
    window.addEventListener("pagehide", resetToTop);
    return () => window.removeEventListener("pagehide", resetToTop);
  }, []);
}
