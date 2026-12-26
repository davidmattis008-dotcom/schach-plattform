import { SettingsPageFrame, SettingsRow } from "./konto/_components";

export default function SettingsPage() {
  return (
    <SettingsPageFrame title="Einstellungen" backHref="/" backLabel="Zur Startseite">
      <SettingsRow
        href="/einstellungen/konto"
        title="Konto"
        description="Passwort, E-Mail, Archivieren und Löschen"
      />
    </SettingsPageFrame>
  );
}
