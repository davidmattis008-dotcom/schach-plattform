"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  maskEmail,
  SettingsPageFrame,
  settingsButtonClassName,
  settingsInputClassName,
} from "../../_components";

export default function ChangeEmailFormPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadEmail() {
      try {
        const { data, error } = await createClient().auth.getUser();
        if (!active) return;
        if (error || !data.user) {
          setMessage("Die aktuelle E-Mail-Adresse konnte nicht geladen werden.");
        } else {
          setEmail(data.user.email ?? "");
        }
      } catch (error) {
        console.error("E-Mail-Adresse konnte nicht geladen werden:", error);
        if (active) setMessage("Die aktuelle E-Mail-Adresse konnte nicht geladen werden.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadEmail();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBusy(true);
    try {
      const { error } = await createClient().auth.updateUser(
        { email: newEmail.trim() },
        { emailRedirectTo: `${window.location.origin}/einstellungen/konto/email` },
      );
      if (error) throw error;
      router.replace("/einstellungen/konto");
    } catch (error) {
      console.error("E-Mail-Adresse konnte nicht geändert werden:", error);
      setMessage("Die E-Mail-Adresse konnte nicht geändert werden. Prüfe die Adresse und versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPageFrame title="E-Mail ändern" backHref="/einstellungen/konto/email" backLabel="E-Mail-Adresse">
      <div className="max-w-xl">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-800 py-3 text-sm">
          <span className="text-zinc-400">Aktuelle E-Mail-Adresse</span>
          <span className="text-white">{loading ? "Wird geladen …" : email ? maskEmail(email) : "Nicht verfügbar"}</span>
        </div>
        <p className="mt-4 text-sm leading-6 text-zinc-400">
          Supabase sendet Bestätigungs-E-Mails, bevor die Änderung wirksam wird.
        </p>
        <form onSubmit={(event) => void handleSubmit(event)} className="mt-5 space-y-4">
          <label className="block text-sm text-zinc-300">
            Neue E-Mail-Adresse
            <input
              className={settingsInputClassName}
              type="email"
              autoComplete="email"
              value={newEmail}
              onChange={(event) => setNewEmail(event.target.value)}
              required
            />
          </label>
          <button type="submit" className={settingsButtonClassName} disabled={busy || loading}>
            {busy ? "Wird gesendet …" : "E-Mail speichern"}
          </button>
          {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}
        </form>
      </div>
    </SettingsPageFrame>
  );
}
