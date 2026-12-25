"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAdminCenter } from "@/components/admin-center-provider";
import { HomeHeaderActionButton, HomeHeaderPanelView, type HomeHeaderPanel } from "@/components/home-header-actions";
import { InstallAppLink } from "@/components/install-app-link";

type MenuItem = { label: string; href: string };
type MobileIconKind = "start" | "analysis" | "tactics" | "training" | "more";

function MobileNavIcon({ kind, compact = false }: { kind: MobileIconKind; compact?: boolean }) {
  const iconSize = compact ? "h-5 w-5" : "h-7 w-7";
  if (kind === "start") {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
        <path d="M4.5 14.4c4.5-.4 10.9-.2 18.2.1" stroke="#8c9296" strokeWidth="4.6" strokeLinecap="round" />
        <path d="M13.5 6.5c2.6 2.5 5.2 5 9.2 7.8-3.8 2.4-6.5 4.8-9 7.4" stroke="#b8bec1" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4.3 8.2v12.1" stroke="#a5abae" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "analysis") {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
        <path d="M18.5 16.6a8.1 8.1 0 1 1-1.7-11.3 8.1 8.1 0 0 1 1.7 11.3Z" fill="#c9ced0" />
        <path d="M7.2 13.2a5.7 5.7 0 0 1 7.2-6.8" stroke="#f4f5f5" strokeWidth="1.5" strokeLinecap="round" />
        <path d="m17.5 17.4 6.1 6.2c1.2 1.3 3.2-.6 2-1.9l-6.1-6.2-2 1.9Z" fill="#858c90" />
        <path d="m19 18.8 4.6 4.7" stroke="#dce0e1" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "tactics") {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
        <path d="m5 6.2 15.6-2.1 2.8 17.4-15.6 2.2L5 6.2Z" fill="#f1eee5" />
        <path d="m7.1 7.8 3.4-.5.5 3.5-3.4.5-.5-3.5Zm6.8-1 3.4-.5.5 3.5-3.4.5-.5-3.5Zm3.4 3 3.4-.5.5 3.5-3.4.5-.5-3.5Zm-6.8 1 3.4-.5.5 3.5-3.4.5-.5-3.5Zm-2.4 4 3.4-.5.5 3.5-3.4.5-.5-3.5Zm6.8-1 3.4-.5.5 3.5-3.4.5-.5-3.5Zm-2.4 4 3.4-.5.5 3.5-3.4.5-.5-3.5Z" fill="#805b43" />
        <path d="m5 6.2 15.6-2.1 2.8 17.4-15.6 2.2L5 6.2Z" stroke="#d9cbb9" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="m7.1 7.8 15.6-2.1M7.7 11.3l15.6-2.1M8.3 14.8 23.9 12M8.8 18.3l15.6-2.1M9.4 21.8 25 19.7M10.5 5.5l2.8 17.4m1.1-17.9 2.8 17.4m1.1-17.9 2.8 17.4" stroke="#79563f" strokeOpacity=".45" strokeWidth=".55" />
      </svg>
    );
  }
  if (kind === "training") {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 32" fill="none" className={compact ? "h-5 w-6" : "h-7 w-9"}>
        <path d="M3 29c.4-5 3.3-7.8 7.7-7.8 4.5 0 7.4 2.8 7.8 7.8H3Z" fill="currentColor" fillOpacity=".8" />
        <path d="M5.4 13c0-5 2-8.1 5.4-8.1 3.5 0 5.5 3.1 5.5 8.1 0 4.8-2 7.7-5.5 7.7-3.4 0-5.4-2.9-5.4-7.7Z" fill="#d8b18f" />
        <path d="M5.1 12.5C5.2 7.1 7.1 4 10.9 4c3.3 0 5.1 2.5 5.4 6.8-2.4-.7-4.1-2-5.2-4-1.1 2.4-3.1 4.2-6 5.7Z" fill="#62462f" />
        <path d="M23 29c.4-5 3.3-7.8 7.7-7.8 4.5 0 7.4 2.8 7.8 7.8H23Z" fill="currentColor" fillOpacity=".55" />
        <path d="M25.4 13c0-5 2-8.1 5.4-8.1 3.5 0 5.5 3.1 5.5 8.1 0 4.8-2 7.7-5.5 7.7-3.4 0-5.4-2.9-5.4-7.7Z" fill="#efc39f" />
        <path d="M25 13c-.5-6.3 1.7-10 6-10 4.1 0 6.1 3.7 5.7 10-2.6-1.6-4.7-3.9-5.9-6.7-1.3 3.1-3.2 5.3-5.8 6.7Z" fill="#dabe79" />
        <path d="M8.8 14h.1m4.3 0h.1m13.9 0h.1m4.3 0h.1" stroke="#493a31" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M10 17c.7.6 1.7.6 2.4 0m18 0c.7.6 1.7.6 2.4 0" stroke="#a06e58" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
      <path d="M5 7.2c4.9-.5 10.6.4 17.8-.1M5 14c5.7.3 10.5-.4 17.9.2M5.2 20.9c5.2-.4 11.4.3 17.5-.1" stroke="#a6abad" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M6 6.4c4.2-.3 8.2.3 11.4.1M6.1 13.3c4.4.5 7.1-.2 10.1.1" stroke="#d9ddde" strokeOpacity=".72" strokeWidth=".9" strokeLinecap="round" />
    </svg>
  );
}

function MobileNavLink({ href, label, kind, active }: { href: string; label: string; kind: MobileIconKind; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition duration-200 ${active ? "bg-white/[0.05] text-[#e7c95c]" : "text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
    >
      {active && <span aria-hidden="true" className="absolute top-1 h-0.5 w-5 rounded-full bg-[#d4af37]/70" />}
      <span><MobileNavIcon kind={kind} /></span>
      <span className={`text-[9px] font-bold tracking-[0.12em] ${active ? "text-[#e7c95c]" : "text-neutral-500"}`}>{label}</span>
    </Link>
  );
}

function DesktopNavLink({ href, label, kind, active }: { href: string; label: string; kind: MobileIconKind; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors duration-200 ${active ? "bg-white/[0.05] font-bold text-[#e7c95c]" : "font-medium text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
    >
      <span className="shrink-0">
        <MobileNavIcon kind={kind} compact />
      </span>
      <span className="tracking-[0.12em]">{label}</span>
      {active && <span aria-hidden="true" className="ml-auto h-2 w-2 rounded-full bg-[#d4af37]/70" />}
    </Link>
  );
}

export default function AppNavigation() {
  const pathname = usePathname();
  const analysisActive = pathname === "/analyse" || pathname.startsWith("/analyse/");
  const tacticsActive = pathname === "/taktik" || pathname.startsWith("/taktik/");
  const trainingActive = pathname === "/lernen" || pathname.startsWith("/lernen/") || pathname === "/repertoire";
  const supplementalPathActive = pathname === "/freunde"
    || pathname.startsWith("/profile")
    || pathname.startsWith("/einstellungen")
    || pathname.startsWith("/admin")
    || pathname === "/impressum"
    || pathname === "/installieren";
  const [open, setOpen] = useState(false);
  const [desktopMoreState, setDesktopMoreState] = useState<{ pathname: string; expanded: boolean } | null>(null);
  const [homePanel, setHomePanel] = useState<HomeHeaderPanel>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { role } = useAdminCenter();

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  if (pathname.startsWith("/login") || pathname.startsWith("/auth") || pathname.startsWith("/forgot-password") || pathname.startsWith("/update-password")) return null;

  function isActive(item: MenuItem) {
    const [route] = item.href.split(/[?#]/);
    if (route === "/verein") return pathname === route;
    return route === "/"
      ? pathname === "/"
      : pathname === route || pathname.startsWith(`${route}/`);
  }

  function navLink(item: MenuItem, nested = false) {
    const active = isActive(item);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => {
          setOpen(false);
        }}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center justify-between rounded-lg px-4 py-2.5 text-sm transition-all duration-200 hover:translate-x-1 ${nested ? "ml-3 border-l border-white/10 pl-4" : ""} ${active ? "font-bold text-[#e7c95c]" : "font-medium text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
      >
        {item.label}
        {active && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#d4af37]/70" />}
      </Link>
    );
  }

  const supplementalNavigation = (
    <>
      {navLink({ label: "Freunde", href: "/freunde" })}
      {navLink({ label: "Profil", href: "/profile" })}
      {navLink({ label: "Einstellungen", href: "/einstellungen" })}
      <div className="mt-2 border-t border-white/10 pt-2">
        {navLink({ label: "Impressum", href: "/impressum" })}
      </div>
      <div className="mt-2 border-t border-white/10 pt-2">
        <InstallAppLink className="flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/[0.04] hover:text-white">App installieren</InstallAppLink>
        {role && navLink({ label: "Adminbereich", href: "/admin" })}
      </div>
    </>
  );
  const moreActive = open || supplementalPathActive;
  const desktopMoreExpanded = desktopMoreState?.pathname === pathname
    ? desktopMoreState.expanded
    : supplementalPathActive;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 grid h-14 grid-cols-[1fr_auto_1fr] items-center border-b border-white/[0.08] bg-[#08090b]/95 px-3 backdrop-blur md:hidden">
        <HomeHeaderActionButton panel="socials" onClick={() => setHomePanel("socials")} className="justify-self-start" />
        <Link href="/" aria-label="CHESSCAGE Startseite" className="flex items-center gap-2 font-semibold tracking-tight text-white"><img src="/logo.png" alt="" className="h-8 w-8 rounded-lg object-cover" /><span className="text-sm tracking-[0.12em]"><span>CHESS</span><span className="text-[#d4af37]">CAGE</span></span></Link>
        <HomeHeaderActionButton panel="news" onClick={() => setHomePanel("news")} className="justify-self-end" />
      </div>

      {open && <button type="button" aria-label="Menü schließen" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />}
      <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.08] bg-[#0c0e11] px-4 py-5 shadow-2xl shadow-black/30 transition-transform duration-300 ease-out md:w-72 md:translate-x-0`}>
        <div className="mb-5 flex items-center gap-1 border-b border-white/10 px-2 pb-5 pt-1">
          <HomeHeaderActionButton panel="socials" compact onClick={() => setHomePanel("socials")} className="hidden md:flex" />
          <Link href="/" onClick={() => setOpen(false)} aria-label="CHESSCAGE Startseite" className="flex min-w-0 items-center gap-3 text-sm font-semibold tracking-[0.12em] text-white">
            <img src="/logo.png" alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
            <span className="truncate">CHESS<span className="text-[#d4af37]">CAGE</span></span>
          </Link>
          <HomeHeaderActionButton panel="news" compact onClick={() => setHomePanel("news")} className="hidden md:flex" />
          <button type="button" onClick={() => setOpen(false)} aria-label="Menü schließen" className="ml-auto rounded-lg px-2 py-1 text-xl text-neutral-500 transition-colors hover:bg-white/10 hover:text-white md:hidden">×</button>
        </div>

        <nav aria-label="Hauptnavigation" className="flex-1 space-y-1 overflow-y-auto">
          <div className="hidden space-y-1 md:block">
            <DesktopNavLink href="/" label="START" kind="start" active={pathname === "/"} />
            <DesktopNavLink href="/analyse" label="ANALYSE" kind="analysis" active={analysisActive} />
            <DesktopNavLink href="/taktik" label="TAKTIK" kind="tactics" active={tacticsActive} />
            <DesktopNavLink href="/lernen" label="TRAINING" kind="training" active={trainingActive} />
          </div>
          <button
            type="button"
            onClick={() => setDesktopMoreState({ pathname, expanded: !desktopMoreExpanded })}
            aria-expanded={desktopMoreExpanded}
            aria-controls="desktop-more-navigation"
            className={`group hidden w-full items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 hover:translate-x-1 md:flex ${desktopMoreExpanded ? "bg-white/[0.05] font-bold text-[#e7c95c]" : "font-medium text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
          >
            <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
              <MobileNavIcon kind="more" compact />
            </span>
            <span className="tracking-[0.12em]">MEHR</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className={`ml-auto h-4 w-4 transition-transform duration-200 ${desktopMoreExpanded ? "rotate-90" : ""}`}>
              <path d="m7.5 4.5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div id="desktop-more-navigation" className={`space-y-1 ${open || desktopMoreExpanded ? "mt-2" : "hidden"}`}>
            {supplementalNavigation}
          </div>
        </nav>
      </aside>

      <nav aria-label="Mobile-Hauptnavigation" className="mobile-bottom-nav fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around gap-1 border-t border-[#d4af37]/15 bg-[#090b0e]/95 px-2 pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden">
        <MobileNavLink href="/" label="START" kind="start" active={pathname === "/"} />
        <MobileNavLink href="/analyse" label="ANALYSE" kind="analysis" active={analysisActive} />
        <MobileNavLink href="/taktik" label="TAKTIK" kind="tactics" active={tacticsActive} />
        <MobileNavLink href="/lernen" label="TRAINING" kind="training" active={trainingActive} />
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Mehr-Menü schließen" : "Weitere Bereiche öffnen"}
          aria-expanded={open}
          className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition duration-200 ${moreActive ? "bg-white/[0.05] text-[#e7c95c]" : "text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
        >
          {moreActive && <span aria-hidden="true" className="absolute top-1 h-0.5 w-5 rounded-full bg-[#d4af37]/70" />}
          <span className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110"><MobileNavIcon kind="more" /></span>
          <span className={`text-[9px] font-bold tracking-[0.12em] ${moreActive ? "text-[#e7c95c]" : "text-neutral-500"}`}>MEHR</span>
        </button>
      </nav>
      <HomeHeaderPanelView panel={homePanel} onClose={() => setHomePanel(null)} />
    </>
  );
}
