"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { SettingsPageFrame, settingsInputClassName } from "../_components";

export default function DeleteAccountPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (confirmation !== "LÖSCHEN") {
      setMessage("Gib zur Bestätigung genau LÖSCHEN ein.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, confirmation }),
      });
      const result = await response.json() as { error?: string; avatarCleanupPending?: boolean };
      if (!response.ok) {
        setMessage(result.error ?? "Das Konto konnte nicht gelöscht werden. Bitte versuche es erneut.");
        return;
      }
      if (result.avatarCleanupPending) {
        setMessage("Das Konto wurde gelöscht. Das Profilbild konnte nicht automatisch entfernt werden.");
        window.setTimeout(() => router.replace("/login?deleted=1"), 1800);
        return;
      }
      router.replace("/login?deleted=1");
    } catch (error) {
      console.error("Kontolöschung konnte nicht abgeschlossen werden:", error);
      setMessage("Der Löschvorgang konnte nicht abgeschlossen werden. Bitte versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SettingsPageFrame title="Konto löschen" backHref="/einstellungen/konto" backLabel="Konto">
      <p className="max-w-xl text-sm leading-6 text-zinc-400">
        Diese Aktion ist endgültig. Mit dem Konto verknüpfte Profildaten und gespeicherte Inhalte werden entfernt; historische Partien können anonymisiert erhalten bleiben.
      </p>
      <form onSubmit={(event) => void handleSubmit(event)} autoComplete="off" className="mt-5 max-w-xl space-y-4">
        <label className="block text-sm text-zinc-300">
          Aktuelles Passwort
          <input
            className={settingsInputClassName}
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm text-zinc-300">
          Zur Bestätigung LÖSCHEN eingeben
          <input
            className={settingsInputClassName}
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="rounded-lg border border-rose-800 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-950/40 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={busy || confirmation !== "LÖSCHEN"}
          >
            {busy ? "Konto wird gelöscht …" : "Endgültig löschen"}
          </button>
        </div>
        {message && <p role="alert" className="text-sm text-rose-200">{message}</p>}
      </form>
    </SettingsPageFrame>
  );
}
