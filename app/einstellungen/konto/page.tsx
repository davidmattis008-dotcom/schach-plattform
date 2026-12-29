"use client";

import { useEffect, useState } from "react";
import { SignOutConfirmation } from "@/components/sign-out-confirmation";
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
      {loading && <p role="status" className="py-4 text-sm text-[#59452f]">Kontodaten werden geladen …</p>}
      {errorMessage && <p role="alert" className="py-4 text-sm text-[#991b1b]">{errorMessage}</p>}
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
            <p className="border-b border-[#76521f]/30 py-3 text-xs text-[#76521f]">
              Archivstatus noch nicht verfügbar; möglicherweise fehlt die Supabase-Migration.
            </p>
          )}
          <SettingsRow
            href="/einstellungen/konto/archivieren"
            title={archived ? "Konto reaktivieren" : "Konto archivieren"}
          />
          <SignOutConfirmation />
          <SettingsRow
            href="/einstellungen/konto/loeschen"
            title="Konto löschen"
          />
        </div>
      )}
    </SettingsPageFrame>
  );
}
