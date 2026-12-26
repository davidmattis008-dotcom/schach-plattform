"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const fieldClassName =
  "mt-2 w-full rounded-lg border border-zinc-700 bg-black px-3 py-2.5 text-sm text-white outline-none transition focus:border-amber-300";
const goldButtonClassName =
  "rounded-lg bg-amber-300 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-200 disabled:cursor-not-allowed disabled:opacity-50";
const quietButtonClassName =
  "rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50";

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {description && <p className="mt-1 text-sm leading-6 text-zinc-400">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function maskEmail(email: string) {
  const [name, domain] = email.split("@");
  if (!name || !domain) return email;
  const [host, ...suffix] = domain.split(".");
  const maskedName = name.length < 3 ? `${name[0]}***` : `${name[0]}${"*".repeat(Math.min(name.length - 2, 10))}${name.at(-1)}`;
  const maskedHost = host.length < 2 ? `${host[0]}***` : `${host[0]}${"*".repeat(Math.min(host.length - 1, 10))}`;
  return `${maskedName}@${maskedHost}${suffix.length ? `.${suffix.join(".")}` : ""}`;
}

function providerLabel(provider: string) {
  const labels: Record<string, string> = {
    email: "E-Mail und Passwort",
    google: "Google",
    apple: "Apple",
    github: "GitHub",
    discord: "Discord",
    facebook: "Facebook",
  };
  return labels[provider] ?? provider;
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [archived, setArchived] = useState(false);
  const [archiveAvailable, setArchiveAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  const [newEmail, setNewEmail] = useState("");
  const [emailMessage, setEmailMessage] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);

  const [sessionMessage, setSessionMessage] = useState("");
  const [sessionBusy, setSessionBusy] = useState(false);

  const [archiveConfirmation, setArchiveConfirmation] = useState("");
  const [archiveMessage, setArchiveMessage] = useState("");
  const [archiveBusy, setArchiveBusy] = useState(false);

  const [showDeleteForm, setShowDeleteForm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) {
          if (active) setLoadError("Kontodaten konnten nicht geladen werden. Bitte melde dich erneut an.");
          return;
        }
        if (active) setUser(data.user);

        const { data: archiveStatus, error: archiveError } = await supabase.rpc("get_my_account_archived");
        if (archiveError) {
          console.error("Archivstatus konnte nicht geladen werden:", archiveError);
          if (active) setArchiveAvailable(false);
        } else if (active) {
          setArchived(archiveStatus === true);
        }
      } catch (error) {
        console.error("Kontoeinstellungen konnten nicht geladen werden:", error);
        if (active) setLoadError("Kontodaten konnten nicht geladen werden. Bitte versuche es erneut.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadAccount();
    return () => {
      active = false;
    };
  }, []);

  async function handlePasswordChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage("");
    if (newPassword !== confirmPassword) {
      setPasswordMessage("Die neuen Passwörter stimmen nicht überein.");
      return;
    }
    if (!user?.email) {
      setPasswordMessage("Für dieses Konto ist keine E-Mail-Adresse hinterlegt.");
      return;
    }

    setPasswordBusy(true);
    const supabase = createClient();
    try {
      const { error: reauthenticationError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });
      if (reauthenticationError) {
        setPasswordMessage("Das aktuelle Passwort ist nicht korrekt.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        console.error("Passwort konnte nicht geändert werden:", updateError);
        setPasswordMessage("Das Passwort konnte nicht geändert werden. Bitte versuche es erneut.");
        return;
      }

      let globalSignOutFailed = false;
      try {
        const { error: signOutError } = await supabase.auth.signOut({ scope: "global" });
        if (signOutError) {
          console.error("Sitzungen konnten nach der Passwortänderung nicht vollständig beendet werden:", signOutError);
          globalSignOutFailed = true;
        }
      } catch (error) {
        console.error("Sitzungen konnten nach der Passwortänderung nicht vollständig beendet werden:", error);
        globalSignOutFailed = true;
      }
      if (globalSignOutFailed) {
        try {
          await supabase.auth.signOut({ scope: "local" });
        } catch (error) {
          console.error("Lokale Sitzung konnte nach der Passwortänderung nicht beendet werden:", error);
        }
        setPasswordMessage("Passwort geändert. Die anderen Sitzungen konnten nicht beendet werden; melde dich dort bitte manuell ab.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        return;
      }

      setPasswordMessage("Passwort geändert und alle Sitzungen beendet. Du kannst dich jetzt erneut anmelden.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      console.error("Passwortänderung fehlgeschlagen:", error);
      setPasswordMessage("Das Passwort konnte nicht geändert werden. Bitte versuche es erneut.");
    } finally {
      setPasswordBusy(false);
    }
  }

  async function handleEmailChange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailMessage("");
    if (!newEmail.trim()) {
      setEmailMessage("Gib eine neue E-Mail-Adresse ein.");
      return;
    }

    setEmailBusy(true);
    try {
      const { error } = await createClient().auth.updateUser(
        { email: newEmail.trim() },
        { emailRedirectTo: `${window.location.origin}/einstellungen` },
      );
      if (error) throw error;
      setEmailMessage("Bitte bestätige die Änderung über die E-Mail-Nachrichten von Supabase.");
      setNewEmail("");
    } catch (error) {
      console.error("E-Mail-Adresse konnte nicht geändert werden:", error);
      setEmailMessage("Die E-Mail-Adresse konnte nicht geändert werden. Prüfe die Adresse und versuche es erneut.");
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleGlobalSignOut() {
    setSessionBusy(true);
    setSessionMessage("");
    try {
      const { error } = await createClient().auth.signOut({ scope: "global" });
      if (error) throw error;
      router.replace("/login");
    } catch (error) {
      console.error("Abmeldung auf allen Geräten fehlgeschlagen:", error);
      setSessionMessage("Die Sitzungen konnten nicht beendet werden. Bitte versuche es erneut.");
      setSessionBusy(false);
    }
  }

  async function handleArchiveToggle() {
    setArchiveBusy(true);
    setArchiveMessage("");
    try {
      const nextArchived = !archived;
      const { data, error } = await createClient().rpc("set_my_account_archived", {
        p_archived: nextArchived,
      });
      if (error) throw error;
      setArchived(data === true);
      setArchiveConfirmation("");
      setArchiveMessage(nextArchived
        ? "Dein Konto ist archiviert. Du kannst es jederzeit hier wieder aktivieren."
        : "Dein Konto ist wieder aktiv.");
    } catch (error) {
      console.error("Kontoarchivierung konnte nicht geändert werden:", error);
      setArchiveAvailable(false);
      setArchiveMessage("Die Archivierung ist noch nicht verfügbar. Bitte prüfe, ob die neue Supabase-Migration angewendet wurde.");
    } finally {
      setArchiveBusy(false);
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDeleteMessage("");
    if (deleteConfirmation !== "LÖSCHEN") {
      setDeleteMessage("Gib zur Bestätigung genau LÖSCHEN ein.");
      return;
    }

    setDeleteBusy(true);
    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, confirmation: deleteConfirmation }),
      });
      const result = await response.json() as { error?: string; avatarCleanupPending?: boolean };
      if (!response.ok) {
        setDeleteMessage(result.error ?? "Das Konto konnte nicht gelöscht werden. Bitte versuche es erneut.");
        return;
      }
      if (result.avatarCleanupPending) {
        setDeleteMessage("Das Konto wurde gelöscht. Das Profilbild konnte nicht automatisch entfernt werden.");
        window.setTimeout(() => router.replace("/login?deleted=1"), 1800);
        return;
      }
      router.replace("/login?deleted=1");
    } catch (error) {
      console.error("Kontolöschung konnte nicht abgeschlossen werden:", error);
      setDeleteMessage("Der Löschvorgang konnte nicht abgeschlossen werden. Bitte versuche es erneut.");
    } finally {
      setDeleteBusy(false);
    }
  }

  const providers = [...new Set(user?.identities?.map((identity) => identity.provider) ?? [])];

  return (
    <main className="min-h-screen bg-black px-5 py-10 text-zinc-100 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">Konto</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Einstellungen</h1>
        <p className="mt-2 text-sm text-zinc-400">Verwalte deine Anmeldung und Kontodaten.</p>

        {loading && <p role="status" className="mt-8 text-sm text-zinc-400">Kontodaten werden geladen …</p>}
        {loadError && <p role="alert" className="mt-8 rounded-xl border border-rose-900 bg-rose-950/40 p-4 text-sm text-rose-200">{loadError}</p>}

        {!loading && !loadError && (
          <div className="mt-8 space-y-5">
            {archived && (
              <p role="status" className="rounded-xl border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
                Dein Konto ist archiviert. Andere Bereiche sind bis zur Reaktivierung gesperrt.
              </p>
            )}

            <SettingsSection title="Passwort ändern" description="Zur Bestätigung wird dein aktuelles Passwort benötigt. Danach wirst du auf allen Geräten abgemeldet.">
              <form onSubmit={(event) => void handlePasswordChange(event)} className="space-y-4">
                <label className="block text-sm text-zinc-300">
                  Aktuelles Passwort
                  <input className={fieldClassName} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
                </label>
                <label className="block text-sm text-zinc-300">
                  Neues Passwort
                  <input className={fieldClassName} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={6} required />
                </label>
                <label className="block text-sm text-zinc-300">
                  Neues Passwort wiederholen
                  <input className={fieldClassName} type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={6} required />
                </label>
                <button className={goldButtonClassName} type="submit" disabled={passwordBusy}>
                  {passwordBusy ? "Wird gespeichert …" : "Passwort speichern"}
                </button>
                {passwordMessage && <p role="status" className="text-sm text-zinc-300">{passwordMessage}</p>}
              </form>
            </SettingsSection>

            <SettingsSection title="Kontaktinformationen" description="Änderungen an der E-Mail-Adresse müssen über Supabase bestätigt werden.">
              <div className="flex flex-col gap-1 border-b border-zinc-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-zinc-400">E-Mail-Adresse</span>
                <span className="text-sm text-white">{user?.email ? maskEmail(user.email) : "Keine E-Mail-Adresse hinterlegt"}</span>
              </div>
              <form onSubmit={(event) => void handleEmailChange(event)} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="block flex-1 text-sm text-zinc-300">
                  Neue E-Mail-Adresse
                  <input className={fieldClassName} type="email" autoComplete="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} required />
                </label>
                <button className={quietButtonClassName} type="submit" disabled={emailBusy}>
                  {emailBusy ? "Wird gesendet …" : "E-Mail ändern"}
                </button>
              </form>
              {emailMessage && <p role="status" className="mt-3 text-sm text-zinc-300">{emailMessage}</p>}
              <div className="mt-5 flex flex-col gap-1 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-sm text-zinc-400">Telefonnummer</span>
                <span className="text-sm text-zinc-500">Telefonverifizierung ist noch nicht verfügbar.</span>
              </div>
            </SettingsSection>

            <SettingsSection title="Verknüpfte Konten" description="Anbieter, die aktuell mit deiner Anmeldung verbunden sind.">
              {providers.length ? (
                <ul className="space-y-2">
                  {providers.map((provider) => (
                    <li key={provider} className="flex items-center justify-between rounded-lg border border-zinc-800 px-3 py-2.5 text-sm">
                      <span>{providerLabel(provider)}</span>
                      <span className="text-xs text-emerald-300">Verbunden</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-zinc-400">Für dieses Konto werden keine verknüpften Anbieter gemeldet.</p>
              )}
            </SettingsSection>

            <SettingsSection title="Kontosicherheit" description="Beende aktive Sitzungen auf anderen Geräten.">
              <button type="button" className={quietButtonClassName} onClick={() => void handleGlobalSignOut()} disabled={sessionBusy}>
                {sessionBusy ? "Sitzungen werden beendet …" : "Auf allen Geräten abmelden"}
              </button>
              {sessionMessage && <p role="alert" className="mt-3 text-sm text-rose-300">{sessionMessage}</p>}
              <div className="mt-5 flex flex-col gap-2 border-t border-zinc-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-zinc-200">Warnungen bei ungewöhnlichen Aktivitäten</p>
                  <p className="mt-1 text-sm text-zinc-500">E-Mail-Verifizierungscodes für solche Warnungen sind derzeit nicht eingerichtet.</p>
                </div>
                <span className="w-fit rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-400">Noch nicht verfügbar</span>
              </div>
            </SettingsSection>

            <SettingsSection
              title={archived ? "Konto reaktivieren" : "Konto archivieren"}
              description={archived
                ? "Dein Konto wird wieder sichtbar und die übrigen Bereiche werden freigeschaltet."
                : "Dein Profil wird aus öffentlichen Ansichten ausgeblendet und die übrigen Bereiche werden gesperrt. Du kannst das Konto später hier reaktivieren."}
            >
              {!archiveAvailable && (
                <p className="mb-4 text-sm text-amber-200">
                  Diese Funktion benötigt eine noch nicht angewendete Supabase-Migration.
                </p>
              )}
              {archiveAvailable && !archived && (
                <label className="mb-4 block text-sm text-zinc-300">
                  Zur Bestätigung ARCHIVIEREN eingeben
                  <input className={fieldClassName} value={archiveConfirmation} onChange={(event) => setArchiveConfirmation(event.target.value)} />
                </label>
              )}
              <button
                type="button"
                className={quietButtonClassName}
                onClick={() => void handleArchiveToggle()}
                disabled={!archiveAvailable || archiveBusy || (!archived && archiveConfirmation !== "ARCHIVIEREN")}
              >
                {archiveBusy ? "Wird gespeichert …" : archived ? "Konto reaktivieren" : "Konto archivieren"}
              </button>
              {archiveMessage && <p role="status" className="mt-3 text-sm text-zinc-300">{archiveMessage}</p>}
            </SettingsSection>

            <SettingsSection title="Konto löschen" description="Diese Aktion ist endgültig. Mit dem Konto verknüpfte Profildaten und gespeicherte Inhalte werden entfernt; historische Partien können anonymisiert erhalten bleiben.">
              {!showDeleteForm ? (
                <button type="button" className="rounded-lg border border-rose-900 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-950/50" onClick={() => setShowDeleteForm(true)}>
                  Konto löschen
                </button>
              ) : (
                <form onSubmit={(event) => void handleDeleteAccount(event)} className="space-y-4">
                  <label className="block text-sm text-zinc-300">
                    Aktuelles Passwort
                    <input className={fieldClassName} type="password" autoComplete="current-password" value={deletePassword} onChange={(event) => setDeletePassword(event.target.value)} required />
                  </label>
                  <label className="block text-sm text-zinc-300">
                    Zur Bestätigung LÖSCHEN eingeben
                    <input className={fieldClassName} value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} required />
                  </label>
                  <div className="flex flex-wrap gap-3">
                    <button className="rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-600 disabled:opacity-50" type="submit" disabled={deleteBusy || deleteConfirmation !== "LÖSCHEN"}>
                      {deleteBusy ? "Konto wird gelöscht …" : "Endgültig löschen"}
                    </button>
                    <button className={quietButtonClassName} type="button" disabled={deleteBusy} onClick={() => { setShowDeleteForm(false); setDeletePassword(""); setDeleteConfirmation(""); setDeleteMessage(""); }}>
                      Abbrechen
                    </button>
                  </div>
                  {deleteMessage && <p role="alert" className="text-sm text-rose-200">{deleteMessage}</p>}
                </form>
              )}
            </SettingsSection>
          </div>
        )}
      </div>
    </main>
  );
}
