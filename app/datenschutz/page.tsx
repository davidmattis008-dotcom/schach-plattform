import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Datenschutzhinweise",
  description: "Informationen zur Verarbeitung personenbezogener Daten auf der Schachplattform.",
};

const sectionHeadingClass = "text-lg font-semibold tracking-tight text-[#38291b] sm:text-xl";
const bodyClass = "mt-3 text-sm leading-7 text-[#59452f]";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-transparent px-5 py-10 text-[#38291b] sm:px-8 sm:py-14">
      <article className="mx-auto max-w-4xl">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76521f]">CHESSCAGE · Datenschutz</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Datenschutzhinweise</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#59452f]">
            Hier erfährst du, welche personenbezogenen Daten CHESSCAGE im Rahmen der vorhandenen Funktionen verarbeitet. Die Plattform befindet sich in der Beta-Phase. Betreiberangaben, die noch nicht bestätigt oder rechtlich geprüft sind, werden direkt beim jeweiligen Thema als offen kenntlich gemacht.
          </p>
          <p className="mt-5 text-xs font-medium text-[#76521f]">Zuletzt geändert: 25. Dezember 2026</p>
        </header>

        <div className="space-y-8">
          <section>
            <h2 className={sectionHeadingClass}>1. Verantwortlicher und Kontakt</h2>
            <address className={bodyClass + " not-italic"}>
              Verantwortlich: David Mattis Bickle<br />
              c/o Adressgeber<br />
              #2516<br />
              An der Alten Ziegelei 38<br />
              48157 Münster<br />
              Datenschutzanfragen:{" "}
              <a href="mailto:datenschutz@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">datenschutz@chesscage.com</a><br />
              Allgemeine Anfragen:{" "}
              <a href="mailto:kontakt@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">kontakt@chesscage.com</a>
            </address>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>2. Verarbeitete Daten und Zwecke</h2>
            <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#59452f] marker:text-[#76521f]">
              <li><strong className="text-[#38291b]">Konto und Anmeldung:</strong> E-Mail-Adresse und Authentifizierungsdaten werden über Supabase Auth verarbeitet, damit du ein Konto erstellen und geschützte Funktionen nutzen kannst.</li>
              <li><strong className="text-[#38291b]">Profil:</strong> Benutzername, freiwillige Biografie und Avatarbild werden für dein Spielerprofil verarbeitet. Profil- und Avataransichten können je nach Funktion auch ohne Anmeldung erreichbar sein.</li>
              <li><strong className="text-[#38291b]">Freunde und Aktivitätsstatus:</strong> Freundschaftsanfragen und bestätigte Freundschaften unterstützen die sozialen Funktionen. Während ein angemeldeter Client aktiv ist, wird der letzte Aktivitätszeitpunkt ungefähr minütlich aktualisiert; laut aktueller Implementierung wird er bestätigten Freunden über die Freundesliste angezeigt.</li>
              <li><strong className="text-[#38291b]">Vereinsbereich:</strong> Herausforderungen sowie Vereinschat und Vereinsneuigkeiten werden verarbeitet, um diese Funktionen bereitzustellen. Vereinschat-Inhalte sind für den zugehörigen Vereinsbereich bestimmt. Private Nachrichten können nicht mehr über die Anwendung versendet oder angezeigt werden; bereits gespeicherte private Nachrichten werden durch diese Änderung nicht gelöscht und können weiterhin für die Moderation verarbeitet werden. Einen globalen Chat gibt es in der aktuellen Anwendung nicht.</li>
              <li><strong className="text-[#38291b]">Partien und Training:</strong> Züge, Ergebnisse, Wertungen, Partieverläufe sowie Taktik- und Lernfortschritt ermöglichen Partien, Analysen, Ranglisten und Trainingsfunktionen. Bestimmte Fortschritte und lokale Partieverläufe liegen im Browser und können bei Anmeldung mit dem Konto synchronisiert werden. Einer Vereinsgruppe zugewiesene Trainingsaufgaben können für deren Mitglieder sichtbar sein.</li>
              <li><strong className="text-[#38291b]">Support:</strong> Nachrichten und Angaben, die du über den Support sendest, werden zur Bearbeitung deiner Anfrage verarbeitet und können bei angemeldeten Anfragen mit dem Konto verknüpft sein.</li>
              <li><strong className="text-[#38291b]">Technischer Betrieb:</strong> Für Auslieferung, Anmeldung, Datenbank und Sicherheit können technische Daten und Protokolle durch die eingesetzten Infrastruktur-Anbieter verarbeitet werden. Welche Protokolldaten konkret anfallen, ist noch nicht vollständig bestätigt.</li>
            </ul>
            <p className={bodyClass}>
              Die konkrete Rechtsgrundlage für jede einzelne Verarbeitung ist noch nicht rechtlich geprüft. Vertragserfüllung, berechtigte Interessen oder eine Einwilligung werden daher hier nicht als abschließend festgelegte Rechtsgrundlage behauptet; diese Zuordnung muss der Verantwortliche vor einer abschließenden Veröffentlichung prüfen.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>3. Cookies, lokaler Speicher und Offline-Funktionen</h2>
            <p className={bodyClass}>
              Für die Anmeldung können technisch erforderliche Sitzungs- oder Authentifizierungs-Cookies von Supabase verwendet werden. Zusätzlich speichert die Website bestimmte Angaben im lokalen Browserspeicher (localStorage), darunter Taktik- und Lernfortschritt, lokale Partieverläufe, den Installationsstatus der App und die Kenntnisnahme dieser Datenschutzhinweise. Konto-Fortschritte und Partien können mit Supabase synchronisiert werden. Browserdaten auf deinem Gerät kannst du über die Einstellungen deines Browsers löschen.
            </p>
            <p className={bodyClass}>
              Der geprüfte Service-Worker-Code enthält derzeit keine Seiten- oder Asset-Caching-Strategie und keinen Offline-Fetch-Handler. Ältere Hinweise auf gespeicherte Spielseiten oder Offline-Bot-Funktionen entsprachen daher nicht dem geprüften aktuellen Quellcode. Im Quellcode wurde kein Analyse- oder Werbe-Cookie-Dienst gefunden; die tatsächlichen Einstellungen der Produktionsumgebung sind noch zu bestätigen.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>4. Empfänger und eingesetzte Anbieter</h2>
            <p className={bodyClass}>
              Supabase wird laut Anwendungscode für Authentifizierung, Datenbank, Community-Funktionen und Dateispeicherung verwendet. E-Mail-Kommunikation über Adressen mit der Domain @chesscage.com wird über Migadu bereitgestellt. Dabei werden insbesondere E-Mail-Adressen, Nachrichteninhalte und technische Übermittlungsdaten verarbeitet, soweit dies für den E-Mail-Dienst erforderlich ist. Im Repository ist außerdem OpenNext mit Cloudflare konfiguriert; die README nennt Vercel. Welcher Anbieter die öffentliche Produktionsseite tatsächlich hostet und ob weitere Anbieter für Monitoring oder Protokolle eingesetzt werden, ist noch offen.
            </p>
            <p className={bodyClass}>
              Die Supabase-Projektregion, mögliche Unterauftragnehmer, Auftragsverarbeitungsvereinbarungen und etwaige Übermittlungen außerhalb des Europäischen Wirtschaftsraums sind dem Betreiber derzeit nicht bekannt. Diese Angaben müssen vor einer abschließenden Datenschutzerklärung anhand der tatsächlichen Anbieter-Konten und Verträge ergänzt werden.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>5. Speicherdauer und Löschung</h2>
            <p className={bodyClass}>
              Browserdaten bleiben auf deinem Gerät gespeichert, bis sie dort gelöscht werden. Konto-, Profil-, Nachrichten-, Support-, Partien- und Wertungsdaten werden in der Datenbank gespeichert, soweit sie für die jeweilige Funktion verarbeitet werden. Konkrete Speicher- und Löschfristen, die Behandlung von Sicherungskopien sowie ein festgelegter Ablauf zur Kontolöschung sind noch nicht bestätigt.
            </p>
            <p className={bodyClass}>
              Eine Selbstbedienungsfunktion zur Kontolöschung ist in der geprüften Anwendung nicht vorhanden. Anfragen zu Auskunft oder Löschung kannst du an{" "}
              <a href="mailto:datenschutz@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">datenschutz@chesscage.com</a>{" "}
              richten. Frühere Trainings-Erinnerungen und Wochenpläne können weiterhin dem Konto zugeordnet sein; das Entfernen der zugehörigen Funktionen löscht vorhandene Daten nicht automatisch.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>6. Minderjährige</h2>
            <p className={bodyClass}>
              Eine Altersgrenze oder besondere Regelung für Minderjährige ist derzeit nicht bestätigt. Eine Altersabfrage ist im geprüften Registrierungsformular nicht vorhanden. Die Altersregelung muss vom Verantwortlichen festgelegt und rechtlich geprüft werden.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>7. Deine Rechte</h2>
            <p className={bodyClass}>
              Im Rahmen der gesetzlichen Voraussetzungen kannst du Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit verlangen sowie einer Verarbeitung widersprechen. Eine erteilte Einwilligung kannst du mit Wirkung für die Zukunft widerrufen. Außerdem kannst du dich bei einer Datenschutzaufsichtsbehörde beschweren. Für Datenschutzanfragen erreichst du den Verantwortlichen unter{" "}
              <a href="mailto:datenschutz@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">datenschutz@chesscage.com</a>.
            </p>
          </section>

          <section>
            <h2 className={sectionHeadingClass}>8. Beta-Phase und Rückmeldungen</h2>
            <p className={bodyClass}>
              CHESSCAGE befindet sich in der Beta-Phase. Funktionen, Datenflüsse und Verfügbarkeit können sich ändern. Angemeldete Nutzer können Fehler oder Anmerkungen über den{" "}
              <Link href="/support" className="font-medium text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">Supportbereich</Link>{" "}
              melden. Bitte sende keine Passwörter und nur personenbezogene Daten, die für die Bearbeitung erforderlich sind.
            </p>
          </section>

          <p className="px-1 text-xs leading-6 text-[#59452f]">
            Diese redaktionelle Überarbeitung ist keine Rechtsberatung. Die ausdrücklich als offen bezeichneten Angaben und die Rechtsgrundlagen müssen vom Verantwortlichen geprüft und ergänzt werden.
          </p>
        </div>
      </article>
    </main>
  );
}
