"use client";

import { useEffect, useRef, useState } from "react";

export function SignOutConfirmation() {
  const [open, setOpen] = useState(false);
  const stayButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    stayButtonRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-5 border-b border-[#76521f]/30 py-4 text-left text-[#38291b] transition hover:border-[#76521f]/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#76521f]"
      >
        <span className="block text-sm font-medium">Abmelden</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Abmeldedialog schließen"
            onClick={() => setOpen(false)}
            className="absolute inset-0 cursor-default"
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-out-title"
            className="relative z-10 w-full max-w-sm rounded-2xl border border-white/10 bg-[#111315] p-5 text-white shadow-2xl"
          >
            <h2 id="sign-out-title" className="text-lg font-semibold">Bist du dir sicher?</h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                ref={stayButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-11 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                Bleiben
              </button>
              <button
                type="button"
                onClick={() => window.location.replace("/api/auth/signout")}
                className="min-h-11 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
              >
                Abmelden
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
