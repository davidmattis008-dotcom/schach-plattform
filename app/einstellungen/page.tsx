import Link from "next/link";
import { SettingsPageFrame } from "./konto/_components";

type SettingsIcon = "sound" | "notifications";

function PlannedSettingsRow({ icon, title }: { icon: SettingsIcon; title: string }) {
  return (
    <div aria-disabled="true" className="flex items-center gap-3 border-b border-zinc-800 py-4">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-white">
        {icon === "sound" ? (
          <>
            <path d="M3 9v6h4l6 4V5L7 9H3Z" fill="currentColor" />
            <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M3 10v4h4l11 5V5L7 10H3Z" fill="currentColor" />
            <path d="m7 14 2 6h4l-2.4-4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 9v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
      </svg>
      <span className="flex-1 text-sm font-medium text-white">{title}</span>
      <svg aria-label="Noch nicht verfügbar" role="img" viewBox="0 0 24 24" fill="none" className="h-4 w-4 shrink-0 text-zinc-500">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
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
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="M7 10V7a5 5 0 0 1 10 0v3" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <rect x="4" y="10" width="16" height="12" rx="2.5" fill="#fcd34d" />
          <circle cx="12" cy="15" r="1.5" fill="#713f12" />
          <path d="M12 16.5v2" stroke="#713f12" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        Konto
      </Link>
      <PlannedSettingsRow icon="sound" title="Ton" />
      <PlannedSettingsRow icon="notifications" title="Benachrichtigungen" />
    </SettingsPageFrame>
  );
}
