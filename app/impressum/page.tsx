import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Anbieterinformationen zu CHESSCAGE.",
};

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-transparent px-5 py-10 text-[#38291b] sm:px-8 sm:py-14">
      <article className="mx-auto max-w-3xl">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Impressum</h1>
        </header>

        <div className="mt-10 space-y-8">
          <section>
            <h2 className="text-lg font-semibold tracking-tight text-[#38291b] sm:text-xl">Angaben gemäß § 5 DDG</h2>
            <address className="mt-3 text-sm leading-7 text-[#59452f] not-italic">
              Verantwortlicher: David Mattis Bickle<br />
              c/o Adressgeber<br />
              #2516<br />
              An der Alten Ziegelei 38<br />
              48157 Münster
            </address>
          </section>

          <section>
            <h2 className="text-lg font-semibold tracking-tight text-[#38291b] sm:text-xl">Kontakt</h2>
            <div className="mt-3 space-y-2 text-sm leading-7 text-[#59452f]">
              <p>
                Verantwortlicher und rechtliche Anliegen:{" "}
                <a href="mailto:davidbickle@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">davidbickle@chesscage.com</a>
              </p>
              <p>
                Allgemeiner Kontakt:{" "}
                <a href="mailto:kontakt@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">kontakt@chesscage.com</a>
              </p>
              <p>
                Support:{" "}
                <a href="mailto:support@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">support@chesscage.com</a>
              </p>
              <p>
                Datenschutzanfragen:{" "}
                <a href="mailto:datenschutz@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">datenschutz@chesscage.com</a>
              </p>
              <p>
                Allgemeine Informationen:{" "}
                <a href="mailto:info@chesscage.com" className="text-[#76521f] underline decoration-[#9a7c54] underline-offset-4 hover:text-[#38291b]">info@chesscage.com</a>
              </p>
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}
