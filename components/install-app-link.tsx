"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { isAppInstalled, markAppInstalled } from "@/lib/pwa-installation";

type InstallAppLinkProps = {
  children: ReactNode;
  className: string;
};

export function InstallAppLink({ children, className }: InstallAppLinkProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const syncInstalledState = () => {
      void isAppInstalled().then((installed) => {
        if (active) setVisible(!installed);
      });
    };
    const handleInstalled = () => {
      markAppInstalled();
      setVisible(false);
    };

    syncInstalledState();
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("pwa-installed", handleInstalled);
    window.addEventListener("storage", syncInstalledState);
    return () => {
      active = false;
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("pwa-installed", handleInstalled);
      window.removeEventListener("storage", syncInstalledState);
    };
  }, []);

  if (!visible) return null;

  return (
    <div className={className}>
      <Link href="/installieren" className="min-w-0 flex-1">{children}</Link>
      <button
        type="button"
        onClick={() => {
          markAppInstalled();
          setVisible(false);
        }}
        className="ml-3 shrink-0 text-xs text-neutral-500 transition-colors hover:text-neutral-200"
        aria-label="App ist bereits installiert; Installationshinweis ausblenden"
        title="Schon installiert?"
      >
        Schon installiert?
      </button>
    </div>
  );
}
