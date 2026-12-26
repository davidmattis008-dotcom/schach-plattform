import Link from "next/link";
import { SettingsPageFrame } from "./konto/_components";

function PlannedSettingsRow({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-zinc-800 py-4">
      <span className="flex items-center gap-3 text-sm font-medium text-white">
        <span aria-hidden="true" className="text-xl">{icon}</span>
        {title}
      </span>
      <span className="rounded-full border border-zinc-800 px-2.5 py-1 text-xs text-zinc-500">Geplant</span>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <SettingsPageFrame title="Einstellungen" backHref="/" backLabel="Zur Startseite">
      <Link
        href="/einstellungen/konto"
        className="flex items-center gap-3 border-b border-zinc-800 py-4 text-sm font-medium text-white transition hover:border-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-300">
          <circle cx="8" cy="15" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path d="m11 12 8-8 3 3-2 2 2 2-2 2-2-2-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Konto
      </Link>
      <PlannedSettingsRow icon="🔊" title="Ton" />
      <PlannedSettingsRow icon="📢" title="Benachrichtigungen" />
    </SettingsPageFrame>
  );
}
