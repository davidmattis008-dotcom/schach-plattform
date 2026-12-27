"use client";

import { useState } from "react";
import { getSafeNextPath } from "@/lib/auth-next-path";
import { createClient } from "@/lib/supabase/client";

type AuthMethodButtonsProps = {
  onEmailClick?: () => void;
  showEmailAction?: boolean;
  setMessage: (message: string) => void;
};

export function AuthMethodButtons({ onEmailClick, showEmailAction = true, setMessage }: AuthMethodButtonsProps) {
  const [pendingProvider, setPendingProvider] = useState<"apple" | "google" | null>(null);
  const socialAuthEnabled = process.env.NEXT_PUBLIC_AUTH_SOCIAL_PROVIDERS_ENABLED === "true";

  async function continueWith(provider: "apple" | "google") {
    setPendingProvider(provider);
    setMessage("");
    try {
      const nextPath = getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
      const redirectUrl = new URL("/auth/callback", window.location.origin);
      redirectUrl.searchParams.set("next", nextPath);
      const { error } = await createClient().auth.signInWithOAuth({
        provider,
        options: { redirectTo: redirectUrl.toString() },
      });
      if (error) throw error;
    } catch (error) {
      console.error(`Anmeldung mit ${provider} fehlgeschlagen:`, error);
      setMessage(`${provider === "apple" ? "Apple" : "Google"}-Anmeldung ist derzeit nicht verfügbar. Bitte versuche es mit E-Mail oder später erneut.`);
      setPendingProvider(null);
    }
  }

  const buttonClass = "flex min-h-12 w-full items-center justify-center gap-3 rounded-xl px-4 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-60";

  return (
    <div className="space-y-3">
      {!socialAuthEnabled && (
        <p className="text-center text-xs leading-5 text-neutral-400">
          Apple- und Google-Anmeldung sind noch nicht im Supabase-Projekt aktiviert.
        </p>
      )}
      <button
        type="button"
        disabled={!socialAuthEnabled || pendingProvider !== null}
        onClick={() => void continueWith("apple")}
        className={`${buttonClass} bg-white text-black hover:bg-neutral-200`}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M16.37 12.22c.02 2.1 1.84 2.8 1.86 2.81-.02.05-.29 1-.96 1.98-.58.84-1.18 1.67-2.13 1.69-.93.02-1.23-.54-2.3-.54-1.08 0-1.42.52-2.3.56-.92.04-1.62-.9-2.2-1.74-1.2-1.72-2.12-4.85-.88-6.97.62-1.05 1.72-1.72 2.91-1.74.91-.02 1.77.61 2.3.61.53 0 1.53-.75 2.58-.64.44.02 1.69.18 2.49 1.36-.06.04-1.49.87-1.47 2.62ZM14.68 6.7c.48-.58.8-1.38.71-2.18-.69.03-1.53.46-2.03 1.04-.45.52-.84 1.33-.73 2.11.77.06 1.57-.39 2.05-.97Z" />
        </svg>
        {pendingProvider === "apple" ? "Weiter zu Apple …" : "Mit Apple fortfahren"}
      </button>
      <button
        type="button"
        disabled={!socialAuthEnabled || pendingProvider !== null}
        onClick={() => void continueWith("google")}
        className={`${buttonClass} border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100`}
      >
        <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5">
          <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.8 6.1-15Z" />
          <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.5H5.8v5.3A20.4 20.4 0 0 0 24 44Z" />
          <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20.4 20.4 0 0 0 0 17.8l6.8-5.3Z" />
          <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6 29.5 4 24 4A20.4 20.4 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12Z" />
        </svg>
        {pendingProvider === "google" ? "Weiter zu Google …" : "Mit Google fortfahren"}
      </button>
      {showEmailAction && onEmailClick && (
        <button
          type="button"
          disabled={pendingProvider !== null}
          onClick={onEmailClick}
          className={`${buttonClass} border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.11]`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Mit E-Mail fortfahren
        </button>
      )}
    </div>
  );
}
