"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { maskEmail, SettingsPageFrame, settingsQuietButtonClassName } from "../_components";

export default function EmailSettingsPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    async function loadEmail() {
      try {
        const { data, error } = await createClient().auth.getUser();
        if (!active) return;
        if (error || !data.user) {
          setErrorMessage("Die E-Mail-Adresse konnte nicht geladen werden.");
        } else {
          setEmail(data.user.email ?? "");
        }
      } catch (error) {
        console.error("E-Mail-Adresse konnte nicht geladen werden:", error);
        if (active) setErrorMessage("Die E-Mail-Adresse konnte nicht geladen werden.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadEmail();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SettingsPageFrame title="E-Mail-Adresse" backHref="/einstellungen/konto" backLabel="Konto">
      <div className="max-w-xl">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 py-3 text-sm">
          <span className="text-zinc-400">Aktuelle E-Mail-Adresse</span>
          <span className="text-white">{loading ? "Wird geladen …" : email ? maskEmail(email) : "Nicht verfügbar"}</span>
        </div>
        {errorMessage && <p role="alert" className="mt-4 text-sm text-rose-300">{errorMessage}</p>}
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          Die neue E-Mail-Adresse muss über Supabase bestätigt werden.
        </p>
        <Link
          href="/einstellungen/konto/email/aendern"
          className={`${settingsQuietButtonClassName} mt-5 inline-flex items-center gap-3`}
        >
          E-Mail-Adresse ändern
          <span aria-hidden="true" className="text-lg text-amber-300">›</span>
        </Link>
      </div>
    </SettingsPageFrame>
  );
}
