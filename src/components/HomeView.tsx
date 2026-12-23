"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { useScrollScenes } from "@/hooks/useScrollScenes";
import { IntroLoader } from "@/components/fx/IntroLoader";
import { CursorFollower } from "@/components/fx/CursorFollower";
import { CommitGraphBackdrop } from "@/components/fx/CommitGraphBackdrop";
import { PillNav } from "@/components/common/PillNav";
import { Hero } from "@/components/sections/Hero";
import { JourneySection } from "@/components/sections/JourneySection";
import { AboutSection } from "@/components/sections/AboutSection";
import { TracksSection } from "@/components/sections/TracksSection";
import { PrizesSection } from "@/components/sections/PrizesSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { RulesSection } from "@/components/sections/RulesSection";
import { FaqSection } from "@/components/sections/FaqSection";
import { FooterSection } from "@/components/sections/FooterSection";

// Heavy 3D Physics Lanyard Badges: Lazy-loaded below the fold
const TeamSection = dynamic(
  () => import("@/components/sections/TeamSection").then((m) => m.TeamSection),
  { ssr: false }
);

export function HomeView() {
  // Initialize smooth scrolling
  useSmoothScroll();

  // Page animations start when the intro screen begins to close
  const [ready, setReady] = useState(false);
  const handleIntroDone = useCallback(() => setReady(true), []);
  useScrollScenes(ready);

  // Starts loading the crew section a screen and a half before it scrolls into view
  const crewRef = useRef<HTMLDivElement>(null);
  const [showCrew, setShowCrew] = useState(false);
  useEffect(() => {
    const el = crewRef.current;
    if (!el || showCrew) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setShowCrew(true), { rootMargin: "150% 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [showCrew]);

  return (
    <div className="relative min-h-dvh bg-background text-foreground selection:bg-brand-green selection:text-black overflow-x-clip">
      <IntroLoader onDone={handleIntroDone} />
      <CursorFollower />

      {/* Live git history behind every section */}
      <CommitGraphBackdrop />

      <PillNav />

      {/* Main Content Flow */}
      <main className="relative z-10 w-full overflow-x-clip">
        <Hero ready={ready} />

        {/* Scroll through the 24 hours */}
        <JourneySection />

        {/* 5 Problem Tracks */}
        <TracksSection />

        {/* Prize pool and what every participant gets */}
        <PrizesSection />

        {/* Unstop, Fueler, UptoSkills and Eventopia */}
        <PartnersSection />

        <AboutSection />

        {/* Judging rubrics and fair-play protocols */}
        <RulesSection />

        {/* FAQ */}
        <FaqSection />

        {/* Organizing Crew: the 3D physics rail downloads only when the visitor scrolls near it */}
        <div ref={crewRef} id={showCrew ? undefined : "team"} className={showCrew ? undefined : "min-h-[60vh]"}>
          {showCrew && <TeamSection />}
        </div>
      </main>

      {/* Footer */}
      <FooterSection />
    </div>
  );
}
