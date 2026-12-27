"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { markAppInstalled } from "@/lib/pwa-installation";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "apple-mobile" | "android" | "windows" | "mac" | "linux";

function PlatformIcon({ kind }: { kind: Platform }) {
  if (kind === "apple-mobile" || kind === "mac") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <path fill="currentColor" d="M17.1 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.1-2.8.8-3.6.8s-2-.8-3.2-.8c-1.6 0-3.1 1-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 2.9 2.4 1.2 0 1.6-.8 3.1-.8s1.9.8 3.2.8 2.1-1.2 2.8-2.4a10 10 0 0 0 1.3-2.7 4 4 0 0 1-2.4-3.9ZM14.7 5.8a4 4 0 0 0 1-2.9 4.1 4.1 0 0 0-2.7 1.4 3.8 3.8 0 0 0-1 2.8 3.5 3.5 0 0 0 2.7-1.3Z" />
      </svg>
    );
  }
  if (kind === "android") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <path d="m5 4 2.2 3M19 4l-2.2 3" stroke="#a4c639" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M4.2 10a7.8 7.8 0 0 1 15.6 0v.5H4.2V10Z" fill="#a4c639" />
        <path d="M4.2 12h15.6v5.2a2 2 0 0 1-2 2h-1v2h-2v-2h-5.4v2h-2v-2h-1a2 2 0 0 1-2-2V12Z" fill="#a4c639" />
        <circle cx="8.5" cy="8.5" r=".7" fill="#111315" />
        <circle cx="15.5" cy="8.5" r=".7" fill="#111315" />
      </svg>
    );
  }
  if (kind === "windows") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <path fill="#42a5f5" d="M2 5.3 10.7 4v7.7H2V5.3Zm10.1-1.5L22 2.3v9.4h-9.9V3.8ZM2 12.9h8.7v7.7L2 19.3v-6.4Zm10.1 0H22v9.4l-9.9-1.5v-7.9Z" />
      </svg>
    );
  }
  if (kind === "linux") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <ellipse cx="12" cy="15" rx="8" ry="7" fill="#f4f4f5" />
        <ellipse cx="12" cy="8.5" rx="4.6" ry="5.5" fill="#f4f4f5" />
        <ellipse cx="12" cy="9.5" rx="3" ry="3.5" fill="#111315" />
        <circle cx="10.9" cy="8.6" r=".55" fill="white" />
        <circle cx="13.1" cy="8.6" r=".55" fill="white" />
        <path d="m11 10.5 1-.6 1 .6-1 1.1-1-1.1Z" fill="#e7a72f" />
        <ellipse cx="12" cy="16" rx="4.5" ry="5" fill="white" />
        <path d="M7.2 20.2 5.5 22h4l1-1.7m6.3-.1 1 1.8h4l-1.7-1.8" fill="#e7a72f" />
      </svg>
    );
  }
  return null;
}

const platforms: { id: Platform; label: string; actions?: { label: string; href: string; target?: "_blank" }[]; instructions?: string[] }[] = [
  {
    id: "apple-mobile",
    label: "iPhone / iPad",
    actions: [{ label: "Safari öffnen", href: "x-safari-https://www.chesscage.com/installieren" }],
  },
  {
    id: "android",
    label: "Android",
    actions: [{ label: "Chrome öffnen", href: "intent://www.chesscage.com/installieren#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fwww.chesscage.com%2Finstallieren;end" }],
  },
  {
    id: "windows",
    label: "Windows",
    actions: [{ label: "Microsoft Edge öffnen", href: "microsoft-edge:https://www.chesscage.com/installieren" }],
  },
  {
    id: "mac",
    label: "Mac",
    actions: [
      { label: "Safari öffnen", href: "https://www.chesscage.com/installieren", target: "_blank" },
      { label: "Browser öffnen", href: "https://www.chesscage.com/installieren", target: "_blank" },
    ],
  },
  {
    id: "linux",
    label: "Linux",
    actions: [{ label: "Browser öffnen", href: "https://www.chesscage.com/installieren", target: "_blank" }],
    instructions: [
      "Öffne CHESSCAGE in Chrome, Chromium oder Edge und wähle das Installationssymbol in der Adressleiste oder im Browsermenü „App installieren“ bzw. „Diese Seite als App installieren“.",
      "Firefox unterstützt unter Linux derzeit keine native PWA-Installation; dort kannst du CHESSCAGE weiterhin im Browser verwenden.",
    ],
  },
];

const platformButtonClass = "flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left font-semibold text-neutral-100 transition-colors hover:bg-white/[0.04] hover:text-white";
const actionButtonClass = "flex w-full items-center justify-center rounded-lg border border-white/10 bg-black px-3 py-3 text-sm font-semibold text-neutral-100 transition-colors hover:bg-white/[0.04] hover:text-white";

export default function InstallierenPage() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [expandedPlatform, setExpandedPlatform] = useState<Platform | null>(null);

  useEffect(() => {
    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      markAppInstalled();
      setInstallPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", handlePrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handlePrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    const prompt = installPrompt;
    setInstallPrompt(null);
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === "accepted") markAppInstalled();
  }

  return (
    <main className="min-h-screen bg-[#000000] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="mx-auto max-w-xl">
        <section className="mt-7 rounded-3xl border border-white/10 bg-[#0b0c0e] p-5 sm:p-8">
          <div className="flex flex-col items-center">
            <Image src="/logo.png" alt="ChessCage" width={76} height={76} className="h-16 w-16 rounded-xl object-cover sm:h-[4.5rem] sm:w-[4.5rem]" priority />
            <h1 className="mt-4 text-center text-3xl font-bold sm:text-4xl">Hole dir ChessCage also App!</h1>
          </div>

          <div className="mt-7 space-y-2">
            {platforms.map((platform) => {
              const expanded = expandedPlatform === platform.id;
              return (
                <section key={platform.id} className="overflow-hidden rounded-xl border border-white/10">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedPlatform(expanded ? null : platform.id)}
                    className={platformButtonClass}
                  >
                    <PlatformIcon kind={platform.id} />
                    <span className="flex-1">{platform.label}</span>
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`h-4 w-4 text-neutral-400 transition-transform ${expanded ? "rotate-180" : ""}`}>
                      <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  {expanded && (
                    <div className="space-y-2 border-t border-white/[0.08] bg-white/[0.015] p-3">
                      {platform.instructions && <ol className="list-decimal space-y-2 px-4 py-2 text-sm leading-relaxed text-neutral-300">{platform.instructions.map((instruction) => <li key={instruction}>{instruction}</li>)}</ol>}
                      {platform.actions?.map((action) => (
                        <a
                          key={action.label}
                          href={action.href}
                          target={action.target}
                          rel={action.target ? "noreferrer" : undefined}
                          className={actionButtonClass}
                        >
                          {action.label}
                        </a>
                      ))}
                      {installPrompt && platform.id !== "apple-mobile" && (
                        <button type="button" onClick={installApp} className={actionButtonClass}>
                          Hole dir ChessCage also App!
                        </button>
                      )}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
