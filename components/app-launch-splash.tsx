"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export function AppLaunchSplash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeout = window.setTimeout(() => setVisible(false), reducedMotion ? 120 : 1450);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className={`app-launch-splash${visible ? "" : " app-launch-splash--hidden"}`} aria-hidden="true">
      <div className="app-launch-logo">
        <Image src="/chess-logo-512.png" alt="" width={512} height={512} priority className="app-launch-logo-base" />
        <span className="app-launch-king-mask" />
        <Image src="/chess-logo-512.png" alt="" width={512} height={512} priority className="app-launch-king" />
      </div>
      <span className="app-launch-wordmark">CHESS<span>CAGE</span></span>
    </div>
  );
}
