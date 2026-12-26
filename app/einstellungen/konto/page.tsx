"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { maskEmail, SettingsPageFrame, SettingsRow } from "./_components";

export default function AccountSettingsPage() {
  const [email, setEmail] = useState("");
  const [archived, setArchived] = useState(false);
  const [archiveAvailable, setArchiveAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const supabase = createClient();
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError || !userData.user) {
          if (active) setErrorMessage("Kontodaten konnten nicht geladen werden. Bitte melde dich erneut an.");
          return;
        }
        if (active) setEmail(userData.user.email ?? "");

        const { data, error } = await supabase.rpc("get_my_account_archived");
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
            description="Passwort ändern"
          />
          <SettingsRow
            href="/einstellungen/konto/email"
            title="E-Mail-Adresse"
            description={email ? maskEmail(email) : "Keine E-Mail-Adresse hinterlegt"}
          />
          {!archiveAvailable && (
            <p className="border-b border-zinc-800 py-3 text-xs text-amber-200">
              Archivstatus noch nicht verfügbar; möglicherweise fehlt die Supabase-Migration.
            </p>
          )}
          <SettingsRow
            href="/einstellungen/konto/archivieren"
            title={archived ? "Konto reaktivieren" : "Konto archivieren"}
            description={archived ? "Dein Konto ist archiviert" : "Profil vorübergehend ausblenden"}
          />
          <SettingsRow
            href="/einstellungen/konto/loeschen"
            title="Konto löschen"
            description="Konto dauerhaft entfernen"
            danger
          />
        </div>
      )}
    </SettingsPageFrame>
  );
}
