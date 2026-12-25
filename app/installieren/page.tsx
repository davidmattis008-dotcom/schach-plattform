"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { markAppInstalled } from "@/lib/pwa-installation";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type Platform = "apple-mobile" | "android" | "windows" | "mac";

function PlatformIcon({ kind }: { kind: Platform | "safari" | "chrome" | "edge" | "browser" }) {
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
  if (kind === "safari") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <circle cx="12" cy="12" r="9.2" fill="#9dd9f4" stroke="#e7f6fc" strokeWidth="1" />
        <circle cx="12" cy="12" r="7.2" fill="none" stroke="#247aaa" strokeWidth=".8" />
        <path d="m15.8 7.4-2.2 5.4-5.4 3.8 2.2-5.4 5.4-3.8Z" fill="#ec4545" />
        <path d="m8.2 16.6 2.2-5.4 5.4-3.8-2.2 5.4-5.4 3.8Z" fill="#f8fbfd" />
        <circle cx="12" cy="12" r="1" fill="#263746" />
      </svg>
    );
  }
  if (kind === "chrome") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <circle cx="12" cy="12" r="10" fill="#fbbc05" />
        <path d="M2.7 7A10 10 0 0 1 21.2 6H11.5a5.5 5.5 0 0 0-4.8 2.8L12 17.2 7.3 21A10 10 0 0 1 2.7 7Z" fill="#ea4335" />
        <path d="M21.2 6a10 10 0 0 1-8.1 16H7.3l4.8-8.3A5.5 5.5 0 0 0 12 12c0-1.8-.9-3.4-2.2-4.4L21.2 6Z" fill="#34a853" />
        <circle cx="12" cy="12" r="4.1" fill="#f8fafc" />
        <circle cx="12" cy="12" r="3.2" fill="#4285f4" />
      </svg>
    );
  }
  if (kind === "edge") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
        <path fill="#18b6a4" d="M21.7 15.2c-.3 4.2-3.9 6.8-8.9 6.8-5.7 0-9.7-3.8-9.7-9.2 0-5.1 3.8-9.8 9.7-10.5 4.5-.5 8.4 2.2 9.2 6.4-1.6-1.8-4-2.8-6.8-2.5-3.9.4-6.5 3.3-6.5 6.7 0 2.3 1.6 3.8 3.7 3.8 1.8 0 3.1-.8 4.2-2.5l5.1 1Z" />
        <path fill="#1976d2" d="M4.4 13.8c.5-2.7 2.8-4.7 6-5.2 3.4-.6 7.4.6 11.6 3.7.3 1 .4 1.9.3 2.9l-5.1-1c-1.1 1.7-2.4 2.5-4.2 2.5-2.1 0-3.7-1.5-3.7-3.8v-.1c-1.8-.1-3.4.3-4.9 1Z" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6">
      <rect x="2.5" y="4" width="19" height="15" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3 7h18" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="5.4" cy="5.5" r=".6" fill="currentColor" />
      <circle cx="7.5" cy="5.5" r=".6" fill="currentColor" />
    </svg>
  );
}

const platforms: { id: Platform; label: string; browsers: { id: "safari" | "chrome" | "edge" | "browser"; label: string; href: string; target?: "_blank" }[] }[] = [
  {
    id: "apple-mobile",
    label: "iPhone / iPad",
    browsers: [{ id: "safari", label: "Safari öffnen", href: "x-safari-https://www.chesscage.com/installieren" }],
  },
  {
    id: "android",
    label: "Android",
    browsers: [{ id: "chrome", label: "Chrome öffnen", href: "intent://www.chesscage.com/installieren#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fwww.chesscage.com%2Finstallieren;end" }],
  },
  {
    id: "windows",
    label: "Windows",
    browsers: [{ id: "edge", label: "Microsoft Edge öffnen", href: "microsoft-edge:https://www.chesscage.com/installieren" }],
  },
  {
    id: "mac",
    label: "Mac",
    browsers: [
      { id: "safari", label: "Safari öffnen", href: "https://www.chesscage.com/installieren", target: "_blank" },
      { id: "browser", label: "Browser öffnen", href: "https://www.chesscage.com/installieren", target: "_blank" },
    ],
  },
];

const platformButtonClass = "flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.025] px-4 py-3 text-left font-semibold text-neutral-100 transition hover:border-[#d4af37]/40 hover:bg-white/[0.05]";
const browserButtonClass = "flex w-full items-center gap-3 rounded-lg border border-white/10 bg-black px-3 py-3 text-sm font-semibold text-neutral-100 transition hover:border-[#d4af37]/40 hover:bg-white/[0.04]";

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
                      {platform.browsers.map((browser) => (
                        <a
                          key={browser.id}
                          href={browser.href}
                          target={browser.target}
                          rel={browser.target ? "noreferrer" : undefined}
                          className={browserButtonClass}
                        >
                          <PlatformIcon kind={browser.id} />
                          <span>{browser.label}</span>
                        </a>
                      ))}
                      {installPrompt && platform.id !== "apple-mobile" && (
                        <button type="button" onClick={installApp} className={browserButtonClass}>
                          <span className="grid h-6 w-6 place-items-center rounded-md bg-white text-sm font-bold text-black" aria-hidden="true">↓</span>
                          <span>Hole dir ChessCage also App!</span>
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
