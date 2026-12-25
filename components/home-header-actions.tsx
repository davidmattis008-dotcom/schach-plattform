"use client";

import { useEffect } from "react";

export type HomeHeaderPanel = "socials" | "news" | null;

const socialProfiles = [
  { platform: "YouTube", href: "https://www.youtube.com/@chesscagecom" },
  { platform: "TikTok", href: "https://www.tiktok.com/@chesscagecom" },
  { platform: "Instagram", href: "https://www.instagram.com/chesscagecom/" },
] as const;

function CommunityIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 40 32" fill="none" className="h-6 w-7">
      <path d="M4 29c.5-5.1 3.4-8 8-8 4.7 0 7.5 2.9 8 8H4Z" fill="#b99b64" />
      <path d="M6.5 13c0-5.1 2.3-8.2 6-8.2s6 3.1 6 8.2-2.3 8-6 8-6-2.9-6-8Z" fill="#d9aa83" />
      <path d="M6.1 12.3c.1-5.1 2.3-8.4 6.4-8.4 3.6 0 5.8 2.5 6 6.8-2.6-.7-4.5-2.1-5.7-4.1-1.2 2.5-3.3 4.4-6.7 5.7Z" fill="#604632" />
      <path d="M9.4 14h.1m5.5 0h.1" stroke="#49352a" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M11 17c.9.7 2 .7 2.9 0" stroke="#9a6654" strokeWidth="1" strokeLinecap="round" />

      <path d="M20 29c.5-5.2 3.4-8.2 8-8.2s7.5 3 8 8.2H20Z" fill="#797e70" />
      <path d="M22.3 13c0-5.4 2.2-8.5 6.1-8.5 3.7 0 6.1 3.1 6.1 8.5 0 4.9-2.4 8-6.1 8-3.9 0-6.1-3.1-6.1-8Z" fill="#efc39f" />
      <path d="M21.8 13.2c-.8-6.7 1.5-11 6.5-11 4.8 0 7.1 4 6.5 11-2.9-1.7-5-4-6.3-7-1.5 3.2-3.7 5.4-6.7 7Z" fill="#d9bb73" />
      <path d="M25.1 14h.1m5.5 0h.1" stroke="#5a4536" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M26.7 17c.9.7 2 .7 2.9 0" stroke="#b67865" strokeWidth="1" strokeLinecap="round" />
      <path d="M8 24.1c2.2 1.2 5.5 1.2 7.7 0m7.1.3c2.3 1 5.4 1 7.6-.1" stroke="#e2d3af" strokeOpacity=".8" strokeWidth=".8" />
    </svg>
  );
}

function NewsIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M12 2.5c-4.2 0-6.5 3-6.5 7.2v5.2c0 .7-.3 1.2-.8 1.8l-1.1 1.2c-.5.6-.1 1.5.7 1.5h15.4c.8 0 1.2-.9.7-1.5l-1.1-1.2c-.5-.6-.8-1.1-.8-1.8V9.7c0-4.2-2.3-7.2-6.5-7.2Z" fill="#e0bd4e" />
      <path d="M9.3 21c.5 1 1.4 1.5 2.7 1.5s2.2-.5 2.7-1.5H9.3Z" fill="#e0bd4e" />
      <path d="M8 7.1c.8-1.1 2-1.7 3.6-1.8" stroke="#fff4c9" strokeOpacity=".8" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function SocialPlatformIcon({ platform }: { platform: "YouTube" | "TikTok" | "Instagram" }) {
  if (platform === "YouTube") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
        <rect x="3" y="5" width="18" height="14" rx="4" stroke="#f5f5f5" strokeWidth="1.7" />
        <path d="m10 9 5 3-5 3V9Z" fill="#f5f5f5" />
      </svg>
    );
  }
  if (platform === "TikTok") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
        <path d="M14 4v10.5a3.5 3.5 0 1 1-3-3.46M14 4c.5 2.7 2.2 4.2 5 4.5" stroke="#f5f5f5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 4v8.5a3.5 3.5 0 1 1-3-3.46" stroke="#f5f5f5" strokeOpacity=".7" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="#f5f5f5" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="4" stroke="#f5f5f5" strokeWidth="1.6" />
      <circle cx="17.5" cy="6.8" r="1" fill="#cfcfcf" />
    </svg>
  );
}

export function HomeHeaderActionButton({
  panel,
  onClick,
  compact = false,
  className = "",
}: {
  panel: Exclude<HomeHeaderPanel, null>;
  onClick: () => void;
  compact?: boolean;
  className?: string;
}) {
  const label = panel === "socials" ? "SOZIALS" : "NEUES";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} öffnen`}
      aria-haspopup="dialog"
      className={`home-header-action group flex shrink-0 items-center justify-center gap-1 text-neutral-200 transition-colors hover:text-white ${compact ? "h-8 w-8" : "min-w-0 flex-col px-1 py-1"} ${className}`}
    >
      <span className="home-header-action__icon">
        {panel === "socials" ? <CommunityIcon /> : <NewsIcon />}
      </span>
      {!compact && <span className="text-[8px] font-bold tracking-[0.1em]">{label}</span>}
    </button>
  );
}

export function HomeHeaderPanelView({
  panel,
  onClose,
}: {
  panel: HomeHeaderPanel;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!panel) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [panel, onClose]);

  if (!panel) return null;
  const heading = panel === "socials" ? "ChessCage auf Social Media" : "Neues bei ChessCage";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/80 p-3 sm:items-center">
      <button type="button" aria-label="Menü schließen" onClick={onClose} className="absolute inset-0 cursor-default" />
      <section role="dialog" aria-modal="true" aria-labelledby="home-header-panel-heading" className="dashboard-enter relative z-10 w-full max-w-md rounded-xl border border-white/12 bg-[#111213] p-5 shadow-xl shadow-black/40">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="home-header-panel-heading" className="text-lg font-bold text-white">{heading}</h2>
          <button type="button" onClick={onClose} aria-label="Menü schließen" className="rounded-lg px-2 py-1 text-xl leading-none text-neutral-400 transition hover:bg-white/10 hover:text-white">×</button>
        </div>
        {panel === "socials" ? (
          <ul className="divide-y divide-white/[0.08]">
            {socialProfiles.map(({ platform, href }) => (
              <li key={platform}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group -mx-2 flex items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-white/[0.04]"
                >
                  <SocialPlatformIcon platform={platform} />
                  <span className="flex-1 font-semibold text-neutral-100">{platform}</span>
                  <span className="text-xs text-[#e7c95c]/80 transition-colors group-hover:text-[#e7c95c]">Profil öffnen <span aria-hidden="true">↗</span></span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-sm leading-6 text-neutral-300">Hier erscheinen künftig Neuigkeiten und Updates zur Plattform.</p>
            <span className="mt-3 inline-flex rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-300">In Planung</span>
          </div>
        )}
      </section>
    </div>
  );
}
