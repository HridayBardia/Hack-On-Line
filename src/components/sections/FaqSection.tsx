"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Mail } from "lucide-react";
import Link from "next/link";
import { FAQS } from "@/lib/faq";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>("faq-1");
  const faqs = FAQS;

  const toggle = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section
      id="faq"
      aria-label="Frequently Asked Questions"
      className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-20 sm:py-28 scroll-mt-28 select-none relative z-10 overflow-x-clip"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 border-b border-white/[0.08] gap-4 mb-10"
      >
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 uppercase tracking-widest mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span>06 // DEVELOPER INQUIRIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Frequently Asked Questions
          </h2>
        </div>
      </motion.div>

      {/* Accordion Container */}
      <div className="divide-y divide-white/[0.08] border-y border-white/[0.08] rounded-2xl bg-zinc-950/40 overflow-hidden">
        {faqs.map((faq, idx) => {
          const isOpen = openId === faq.id;
          return (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.06,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="transition-colors hover:bg-white/[0.02]"
            >
              <button
                onClick={() => toggle(faq.id)}
                className="w-full py-4 sm:py-5 px-4 sm:px-7 min-h-11 text-left flex items-center justify-between gap-3 sm:gap-4 focus:outline-none cursor-pointer"
                aria-expanded={isOpen}
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-zinc-400 shrink-0">
                    {faq.category}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-white tracking-tight">
                    {faq.question}
                  </span>
                </div>

                <div
                  className={`p-1.5 rounded-full bg-white/5 text-zinc-400 transition-transform duration-200 shrink-0 ${isOpen ? "rotate-180 text-white" : ""
                    }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </div>
              </button>

              <motion.div
                initial={false}
                animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                transition={{ duration: 0.2 }}
                inert={!isOpen}
                className="overflow-hidden"
              >
                    <div className="px-6 sm:px-7 pb-6 pt-1 text-xs sm:text-sm text-zinc-400 leading-relaxed border-t border-white/[0.04]">
                      <p>{faq.answer}</p>
                    </div>
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-6 text-sm text-zinc-400">
        Prizes up to ₹15,000, and every registered participant gets a certificate, AI credits and goodies.{" "}
        <Link href="/prizes" className="text-white font-medium underline underline-offset-4 hover:text-brand-green">
          See all prizes and rewards →
        </Link>
      </p>

      {/* Contact Prompt */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="mt-8 p-5 rounded-2xl bg-zinc-950/40 border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400"
      >
        <div className="flex items-center gap-2.5">
          <Mail className="w-4 h-4 text-brand-green" />
          <span>Have queries, need help, or exploring collaborations? Reach out anytime:</span>
        </div>
        <a
          href="https://mail.google.com/mail/?view=cm&fs=1&to=hackon.line2027@gmail.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-white font-medium hover:underline transition-colors font-mono"
        >
          hackon.line2027@gmail.com →
        </a>
      </motion.div>
    </section>
  );
}
