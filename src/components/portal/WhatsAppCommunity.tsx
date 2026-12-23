"use client";

import { useEffect, useRef } from "react";
import { WHATSAPP_COMMUNITY_URL, WHATSAPP_INVITE_COOKIE } from "@/lib/whatsapp";

function WhatsAppLogo({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/** A join button that stays at the bottom right, and a one-time invitation right after registering. */
export function WhatsAppCommunity() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (document.cookie.split("; ").some((c) => c.startsWith(`${WHATSAPP_INVITE_COOKIE}=`))) dialog.current?.showModal();
  }, []);

  const forget = () => {
    document.cookie = `${WHATSAPP_INVITE_COOKIE}=; path=/; max-age=0`;
  };

  return (
    <>
      {/* Above the bottom tab bar on phones */}
      <a
        href={WHATSAPP_COMMUNITY_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Join our WhatsApp community"
        title="Join our WhatsApp community"
        className="fixed right-4 bottom-[calc(6rem+env(safe-area-inset-bottom,0px))] z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/50 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white lg:right-6 lg:bottom-6"
      >
        <WhatsAppLogo className="size-8" />
      </a>

      <dialog
        ref={dialog}
        onClose={forget}
        aria-labelledby="whatsapp-invite-title"
        className="m-auto w-[calc(100%-2rem)] max-w-md border border-white/15 bg-surface p-6 text-center text-foreground backdrop:bg-black/75 sm:p-8"
      >
        <WhatsAppLogo className="mx-auto size-12 text-[#25D366]" />
        <h2 id="whatsapp-invite-title" className="mt-4 text-2xl">You&apos;re registered!</h2>
        <p className="mt-2 text-text-muted">Join our WhatsApp community for updates, announcements and help during the hackathon.</p>
        <p className="mt-4 border border-brand-cyan/40 bg-[#07181d] p-3 text-sm leading-relaxed text-foreground">
          <strong>Remember:</strong> problem statements come out at <strong>8:45 AM IST on 27 February</strong>, 15 minutes before hacking starts. Start building at 9:00 AM.
        </p>
        <a href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer" onClick={() => dialog.current?.close()} className="btn btn-primary mt-6 w-full">
          Join the community
        </a>
        <button type="button" onClick={() => dialog.current?.close()} className="mt-3 min-h-11 w-full text-sm text-text-muted underline underline-offset-4 hover:text-foreground">
          Maybe later
        </button>
      </dialog>
    </>
  );
}
