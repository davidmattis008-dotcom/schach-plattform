import Link from "next/link";
import { SupportCenter } from "@/components/support-center";

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8 sm:py-12">
      <div className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm text-slate-400 underline underline-offset-4 hover:text-white">← Übersicht</Link>
        <header className="mb-7 mt-6">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Support</h1>
        </header>
        <p className="mb-5 text-sm text-slate-300">
          Du erreichst den Support auch per E-Mail unter{" "}
          <a href="mailto:support@chesscage.com" className="text-amber-200 underline underline-offset-4">support@chesscage.com</a>.
        </p>
        <SupportCenter />
      </div>
    </main>
  );
}
