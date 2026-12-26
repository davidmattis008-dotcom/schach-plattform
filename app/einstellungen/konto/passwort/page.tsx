import Link from "next/link";
import { SettingsPageFrame, settingsQuietButtonClassName } from "../_components";

export default function PasswordSettingsPage() {
  return (
    <SettingsPageFrame title="Passwort" backHref="/einstellungen/konto" backLabel="Konto">
      <p className="mb-5 text-sm text-zinc-400">Verwalte das Passwort für dein CHESSCAGE-Konto.</p>
      <Link
        href="/einstellungen/konto/passwort/aendern"
        className={`${settingsQuietButtonClassName} inline-flex items-center gap-3`}
      >
        Passwort ändern
        <span aria-hidden="true" className="text-lg text-amber-300">›</span>
      </Link>
    </SettingsPageFrame>
  );
}
