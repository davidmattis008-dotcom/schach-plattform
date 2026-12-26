import Link from "next/link";
import { SettingsPageFrame } from "./konto/_components";

type SettingsIcon = "sound" | "notifications";

function PlannedSettingsRow({ icon, title }: { icon: SettingsIcon; title: string }) {
  return (
    <div aria-disabled="true" className="flex items-center gap-3 border-b border-zinc-800 py-4">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-zinc-400">
        {icon === "sound" ? (
          <>
            <path d="M4 9v6h4l5 4V5L8 9H4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M4 10v4h3l10 5V5L7 10H4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
            <path d="m7 14 2 6h4l-2.4-4.8M20 9v6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <span>
        <span className="block text-sm font-medium text-zinc-400">{title}</span>
        <span className="mt-1 block text-xs text-zinc-600">Demnächst</span>
      </span>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <SettingsPageFrame title="Einstellungen" backHref="/" backLabel="Zur Startseite" showBack={false}>
      <Link
        href="/einstellungen/konto"
        className="flex items-center gap-3 border-b border-zinc-800 py-4 text-sm font-medium text-white transition hover:border-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-amber-300">
          <rect x="5" y="10" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Konto
      </Link>
      <PlannedSettingsRow icon="sound" title="Ton" />
      <PlannedSettingsRow icon="notifications" title="Benachrichtigungen" />
    </SettingsPageFrame>
  );
}
