"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { isAppInstalled } from "@/lib/pwa-installation";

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
    const handleInstalled = () => setVisible(false);

    syncInstalledState();
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      active = false;
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (!visible) return null;

  return <Link href="/installieren" className={className}>{children}</Link>;
}
