"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SettingsPageFrame, settingsButtonClassName } from "../_components";

export default function ArchiveAccountPage() {
  const router = useRouter();
  const [archived, setArchived] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(true);
  const [available, setAvailable] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadStatus() {
      try {
        const { data, error } = await createClient().rpc("get_my_account_archived");
        if (!active) return;
        if (error) {
          console.error("Archivstatus konnte nicht geladen werden:", error);
          setAvailable(false);
          setMessage("Archivieren ist noch nicht verfügbar. Prüfe, ob die Supabase-Migration angewendet wurde.");
        } else {
          setArchived(data === true);
        }
      } catch (error) {
        console.error("Archivstatus konnte nicht geladen werden:", error);
        if (active) {
          setAvailable(false);
          setMessage("Archivstatus konnte nicht geladen werden. Bitte versuche es erneut.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStatus();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!archived && confirmation !== "ARCHIVIEREN") {
      setMessage("Gib zur Bestätigung genau ARCHIVIEREN ein.");
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await createClient().rpc("set_my_account_archived", {
        p_archived: !archived,
      });
      if (error) throw error;
      setArchived(data === true);
      setConfirmation("");
      router.replace("/einstellungen/konto");
    } catch (error) {
      console.error("Archivstatus konnte nicht geändert werden:", error);
      setAvailable(false);
      setMessage("Die Änderung ist fehlgeschlagen. Prüfe, ob die Supabase-Migration angewendet wurde.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPageFrame
      title={archived ? "Konto reaktivieren" : "Konto archivieren"}
      backHref="/einstellungen/konto"
      backLabel="Konto"
    >
      <p className="max-w-xl text-sm leading-6 text-[#59452f]">
        {archived
          ? "Dein Profil wird wieder sichtbar und du kannst die übrigen Bereiche erneut nutzen."
          : "Dein Profil wird aus öffentlichen Ansichten ausgeblendet. Du kannst dein Konto später hier wieder reaktivieren."}
      </p>
      {loading && <p role="status" className="mt-5 text-sm text-[#59452f]">Kontostatus wird geladen …</p>}
      {!loading && (
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-5 max-w-xl space-y-4">
          {!archived && (
            <label className="block text-sm text-[#59452f]">
              Zur Bestätigung ARCHIVIEREN eingeben
              <input
                className="mt-2 w-full rounded-lg border border-zinc-700 bg-black px-3 py-2.5 text-sm text-white outline-none focus:border-amber-300"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                required
              />
            </label>
          )}
          <button
            type="submit"
            className={settingsButtonClassName}
            disabled={!available || busy || (!archived && confirmation !== "ARCHIVIEREN")}
          >
            {busy ? "Wird gespeichert …" : archived ? "Konto reaktivieren" : "Konto archivieren"}
          </button>
          {message && <p role="alert" className="text-sm text-[#76521f]">{message}</p>}
        </form>
      )}
    </SettingsPageFrame>
  );
}
