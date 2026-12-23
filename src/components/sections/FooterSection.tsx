"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ExternalLink, ArrowUp, Clock } from "lucide-react";
import { StatementNotice } from "@/components/common/StatementNotice";
import { AccountLink } from "@/components/common/AccountLink";
import { GUIDES } from "@/lib/guide";
import { PARTNERS } from "@/lib/partners";
import { tracks } from "@/lib/tracks";

export function FooterSection() {
  const [istTime, setIstTime] = useState("");
  const [utcTime, setUtcTime] = useState("");

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      setIstTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour12: false,
        }) + " IST"
      );
      setUtcTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "UTC",
          hour12: false,
        }) + " UTC"
      );
    };

    updateClocks();
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative bg-[#050607] pt-16 pb-12 border-t border-white/[0.08] text-xs font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Top Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-12 border-b border-white/[0.08] text-zinc-400">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.webp"
              alt="Hack On-Line 2027 logo"
              width={700}
              height={475}
              loading="lazy"
              className="h-7 w-auto object-contain filter drop-shadow-[0_0_8px_rgba(39,246,87,0.4)]"
            />
            <span className="flex items-center gap-2 font-semibold text-white">
              <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
              <span>Hack On-Line // 2027 Sprint</span>
            </span>
            <span className="hidden sm:inline text-zinc-600">•</span>
            <span className="hidden sm:inline text-xs text-zinc-500">
              February 27–28, 2027
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-500" />
              <span>{istTime || "09:00:00 IST"}</span>
            </div>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500">{utcTime || "03:30:00 UTC"}</span>
          </div>
        </div>

        <StatementNotice className="mb-12" />

        {/* Partner logos */}
        <div className="mb-12 flex flex-col items-center gap-4 sm:mb-16 sm:flex-row sm:justify-between">
          <a href="#partners" className="font-mono text-[10px] uppercase tracking-widest text-zinc-400 hover:text-white transition-colors">
            Event partners
          </a>
          <ul className="flex flex-wrap items-center justify-center gap-3">
            {PARTNERS.map((partner) => (
              <li key={partner.id}>
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${partner.name}, ${partner.role}`}
                  className="flex h-14 min-w-28 items-center justify-center rounded-xl bg-white px-4 transition-transform duration-300 hover:-translate-y-0.5"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={partner.logo}
                    alt={`${partner.name} logo`}
                    width={partner.logoWidth}
                    height={partner.logoHeight}
                    loading="lazy"
                    decoding="async"
                    style={{ height: Math.min(partner.logoShowHeight, 40), width: "auto", maxWidth: 130 }}
                    className="object-contain"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Directory Grid */}
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-12 sm:mb-16">
          {/* Col 1 */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Registration & Links
            </div>
            <ul className="space-y-2.5 text-zinc-400">
              <li>
                <AccountLink className="hover:text-white transition-colors" />
              </li>
              <li>
                <Link href="/prizes" className="hover:text-white transition-colors">
                  Prizes: certificate, AI credits &amp; goodies
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy notice
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms and conditions
                </Link>
              </li>
              <li>
                <a
                  href="https://unstop.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>Unstop (Hosting &amp; Outreach Partner)</span>
                  <ExternalLink className="w-3 h-3 text-zinc-600" />
                </a>
              </li>
              <li>
                <a href="#rules" className="hover:text-white transition-colors">
                  Rules & Criteria
                </a>
              </li>
              <li>
                <a href="#tracks" className="hover:text-white transition-colors">
                  5 Problem Tracks
                </a>
              </li>
              {GUIDES.map((guide) => (
                <li key={guide.path}>
                  <Link href={guide.path} className="hover:text-white transition-colors">
                    {guide.name}
                  </Link>
                </li>
              ))}
              {tracks.map((track) => (
                <li key={track.slug}>
                  <Link href={`/tracks/${track.slug}`} className="hover:text-white transition-colors">
                    {track.name} track
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 2 */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              About & Sprints
            </div>
            <ul className="space-y-2.5 text-zinc-400">
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  About Hack On-Line
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-white transition-colors">
                  Engineering Doctrines
                </a>
              </li>
              <li>
                <a href="#team" className="hover:text-white transition-colors">
                  Organizing Crew
                </a>
              </li>
              <li>
                <Link href="/hackonline/hackonline/tejasw" className="hover:text-white transition-colors">
                  Tejasw S, Technical Committee
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Judging Rubrics
            </div>
            <ul className="space-y-2.5 text-zinc-400">
              <li>
                <a href="#rules" className="hover:text-white transition-colors">
                  100% Evaluation Matrix
                </a>
              </li>
              <li>
                <a href="#rules" className="hover:text-white transition-colors">
                  Anti-Cheat & Git Telemetry
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Governance & IP
            </div>
            <ul className="space-y-2.5 text-zinc-400">
              <li>
                <a href="#rules" className="hover:text-white transition-colors">
                  100% Builder IP Retention
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  Eligibility & Rules
                </a>
              </li>
              <li>
                <a
                  href="https://mail.google.com/mail/?view=cm&fs=1&to=hackon.line2027@gmail.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors break-all"
                >
                  Queries & Collabs: hackon.line2027@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 text-center sm:text-left">
          <div>
            © 2027 Hack On-Line. All rights reserved. Built for builders.
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={scrollToTop}
              className="min-w-11 min-h-11 flex items-center justify-center p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
