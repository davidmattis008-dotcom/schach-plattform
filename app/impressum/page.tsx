import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impressum",
  description: "Anbieterinformationen zu CHESSCAGE.",
};

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-slate-100 sm:px-8 sm:py-14">
      <article className="mx-auto max-w-3xl">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Impressum</h1>
        </header>

        <div className="mt-10 space-y-8">
          <section>
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Angaben gemäß § 5 DDG</h2>
            <address className="mt-3 text-sm leading-7 text-slate-300 not-italic">
              Verantwortlicher: David Mattis Bickle<br />
              c/o Adressgeber<br />
              #2516<br />
              An der Alten Ziegelei 38<br />
              48157 Münster
            </address>
          </section>

          <section>
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Kontakt</h2>
            <div className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
              <p>
                Verantwortlicher und rechtliche Anliegen:{" "}
                <a href="mailto:contact.davidbickle@gmail.com" className="text-amber-200 underline underline-offset-4">contact.davidbickle@gmail.com</a>
              </p>
              <p>
                Allgemeiner ChessCage-Kontakt:{" "}
                <a href="mailto:chesscagecom@gmail.com" className="text-amber-200 underline underline-offset-4">chesscagecom@gmail.com</a>
              </p>
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}
