import Link from "next/link";
import { SettingsPageFrame, settingsQuietButtonClassName } from "../_components";

export default function PasswordSettingsPage() {
  return (
    <SettingsPageFrame title="Passwort" backHref="/einstellungen/konto" backLabel="Konto">
      <p className="mb-5 text-sm text-[#59452f]">Verwalte das Passwort für dein CHESSCAGE-Konto.</p>
      <Link
        href="/einstellungen/konto/passwort/aendern"
        className={`${settingsQuietButtonClassName} inline-flex items-center`}
      >
        Passwort ändern
      </Link>
    </SettingsPageFrame>
  );
}
