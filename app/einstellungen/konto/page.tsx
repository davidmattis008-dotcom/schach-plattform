"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { SettingsPageFrame, SettingsRow } from "./_components";

export default function AccountSettingsPage() {
  const [archived, setArchived] = useState(false);
  const [archiveAvailable, setArchiveAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const { data, error } = await createClient().rpc("get_my_account_archived");
        if (error) {
          console.error("Archivstatus konnte nicht geladen werden:", error);
          if (active) setArchiveAvailable(false);
        } else if (active) {
          setArchived(data === true);
        }
      } catch (error) {
        console.error("Kontodaten konnten nicht geladen werden:", error);
        if (active) setErrorMessage("Kontodaten konnten nicht geladen werden. Bitte versuche es erneut.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAccount();
    return () => {
      active = false;
    };
  }, []);

  return (
    <SettingsPageFrame title="Konto" backHref="/einstellungen" backLabel="Einstellungen">
      {loading && <p role="status" className="py-4 text-sm text-zinc-400">Kontodaten werden geladen …</p>}
      {errorMessage && <p role="alert" className="py-4 text-sm text-rose-300">{errorMessage}</p>}
      {!loading && !errorMessage && (
        <div>
          <SettingsRow
            href="/einstellungen/konto/passwort"
            title="Passwort"
          />
          <SettingsRow
            href="/einstellungen/konto/email"
            title="E-Mail-Adresse"
          />
          {!archiveAvailable && (
            <p className="border-b border-zinc-800 py-3 text-xs text-amber-200">
              Archivstatus noch nicht verfügbar; möglicherweise fehlt die Supabase-Migration.
            </p>
          )}
          <SettingsRow
            href="/einstellungen/konto/archivieren"
            title={archived ? "Konto reaktivieren" : "Konto archivieren"}
          />
          <a
            href="/api/auth/signout"
            className="flex items-center justify-between gap-5 border-b border-zinc-800 py-4 text-white transition hover:border-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium">Abmelden</span>
              <span className="mt-1 block text-sm text-zinc-400">Deine Sitzung auf diesem Gerät beenden.</span>
            </span>
          </a>
          <SettingsRow
            href="/einstellungen/konto/loeschen"
            title="Konto löschen"
          />
        </div>
      )}
    </SettingsPageFrame>
  );
}
