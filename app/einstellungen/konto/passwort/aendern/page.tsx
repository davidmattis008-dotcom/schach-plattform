"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SettingsPageFrame, settingsButtonClassName, settingsInputClassName } from "../../_components";

export default function ChangePasswordFormPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (newPassword !== confirmPassword) {
      setMessage("Die neuen Passwörter stimmen nicht überein.");
      return;
    }

    setBusy(true);
    const supabase = createClient();
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError || !userData.user?.email) {
        setMessage("Deine Kontodaten konnten nicht bestätigt werden. Bitte melde dich erneut an.");
        return;
      }

      const { error: reauthenticationError } = await supabase.auth.signInWithPassword({
        email: userData.user.email,
        password: currentPassword,
      });
      if (reauthenticationError) {
        setMessage("Das aktuelle Passwort konnte nicht bestätigt werden.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        console.error("Passwort konnte nicht geändert werden:", updateError);
        setMessage("Das Passwort konnte nicht gespeichert werden. Bitte versuche es erneut.");
        return;
      }

      try {
        const { error } = await supabase.auth.signOut({ scope: "others" });
        if (error) {
          console.error("Andere Sitzungen konnten nicht beendet werden:", error);
        }
      } catch (error) {
        console.error("Andere Sitzungen konnten nicht beendet werden:", error);
      }

      router.replace("/einstellungen/konto");
    } catch (error) {
      console.error("Passwortänderung fehlgeschlagen:", error);
      setMessage("Das Passwort konnte nicht gespeichert werden. Bitte versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPageFrame title="Passwort ändern" backHref="/einstellungen/konto/passwort" backLabel="Passwort">
      <p className="mb-5 text-sm leading-6 text-zinc-400">
        Gib dein aktuelles Passwort ein. Nach dem Speichern kehrst du zu den Kontoeinstellungen zurück.
      </p>
      <form onSubmit={(event) => void handleSubmit(event)} autoComplete="off" className="max-w-xl space-y-4">
        <label className="block text-sm text-zinc-300">
          Aktuelles Passwort
          <input
            className={settingsInputClassName}
            type="password"
            autoComplete="new-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-zinc-300">
          Neues Passwort
          <input
            className={settingsInputClassName}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            minLength={6}
            required
          />
        </label>
        <label className="block text-sm text-zinc-300">
          Neues Passwort wiederholen
          <input
            className={settingsInputClassName}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={6}
            required
          />
        </label>
        <button type="submit" className={settingsButtonClassName} disabled={busy}>
          {busy ? "Wird gespeichert …" : "Passwort speichern"}
        </button>
        {message && <p role="alert" className="text-sm text-rose-300">{message}</p>}
      </form>
    </SettingsPageFrame>
  );
}
