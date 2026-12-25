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
    const syncInstalledState = () => setVisible(!isAppInstalled());
    const handleInstalled = () => {
      markAppInstalled();
      setVisible(false);
    };

    syncInstalledState();
    window.addEventListener("appinstalled", handleInstalled);
    window.addEventListener("pwa-installed", handleInstalled);
    window.addEventListener("storage", syncInstalledState);
    return () => {
      window.removeEventListener("appinstalled", handleInstalled);
      window.removeEventListener("pwa-installed", handleInstalled);
      window.removeEventListener("storage", syncInstalledState);
    };
  }, []);

  if (!visible) return null;

  return (
    <Link href="/installieren" className={className}>
      <span>{children}</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6 shrink-0">
        <rect x="5.5" y="1.5" width="13" height="21" rx="2.5" fill="#f4f5f5" stroke="#111315" strokeWidth="2" />
        <rect x="7.5" y="4" width="9" height="15" rx="1" fill="#fff" />
        <path d="M12 7v6m-3-2 3 3 3-3" stroke="#c93434" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="21" r=".7" fill="#111315" />
      </svg>
    </Link>
  );
}
