"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HomeHeaderActionButton, HomeHeaderPanelView, type HomeHeaderPanel } from "@/components/home-header-actions";
import { InstallAppLink } from "@/components/install-app-link";
import { FriendsNavIcon } from "@/components/friends-nav-icon";
import { createClient } from "@/lib/supabase/client";
import { getProfileAvatarSrc } from "@/lib/profile-avatar";
import { ProfileAvatarPlaceholder } from "@/components/profile-avatar-placeholder";

type SupplementalIconKind = "friends" | "profile" | "settings" | "imprint" | "privacy" | "support";
type MenuItem = { label: string; href: string; icon?: SupplementalIconKind };
type MobileIconKind = "start" | "analysis" | "tactics" | "training" | "friends" | "more";

function MobileNavIcon({ kind, compact = false }: { kind: MobileIconKind; compact?: boolean }) {
  const iconSize = compact ? "h-5 w-5" : "h-7 w-7";
  if (kind === "start") {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
        <circle cx="14" cy="14" r="11.2" fill="#858c90" />
        <circle cx="14" cy="14" r="8.7" fill="#f4f5f5" />
        <circle cx="14" cy="14" r="10.7" stroke="#c4c9cb" strokeWidth=".8" />
        <g transform="rotate(15 14 14)">
          <path d="M14 6.2 16.7 14 14 13l-2.7 1L14 6.2Z" fill="#b64f45" />
          <path d="M14 21.8 11.3 14l2.7 1 2.7-1L14 21.8Z" fill="#a4aaad" />
        </g>
        <circle cx="14" cy="14" r="1.4" fill="#777e82" />
      </svg>
    );
  }
  if (kind === "analysis") {
    return (
      <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
        <path d="M18.5 16.6a8.1 8.1 0 1 1-1.7-11.3 8.1 8.1 0 0 1 1.7 11.3Z" fill="#c9ced0" />
        <path d="M7.2 13.2a5.7 5.7 0 0 1 7.2-6.8" stroke="#f4f5f5" strokeWidth="1.5" strokeLinecap="round" />
        <path d="m17.5 17.4 6.1 6.2c1.2 1.3 3.2-.6 2-1.9l-6.1-6.2-2 1.9Z" fill="#805b43" />
        <path d="m19 18.8 4.6 4.7" stroke="#b38a67" strokeWidth="1.3" strokeLinecap="round" />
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
  if (kind === "friends") {
    return <FriendsNavIcon compact={compact} />;
  }
  if (kind === "training") {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 32" fill="none" className={compact ? "h-5 w-6" : "h-7 w-9"}>
        <path d="M3 29c.5-5.1 3.3-7.9 7.8-7.9 4.5 0 7.4 2.8 7.8 7.9H3Z" fill="#858c90" />
        <path d="M5.5 13c0-5 2-8 5.4-8s5.4 3 5.4 8-2 7.8-5.4 7.8-5.4-2.8-5.4-7.8Z" fill="#d8b18f" />
        <path d="M5.1 12.3C5.2 7.1 7.1 4 10.9 4c3.3 0 5.1 2.5 5.4 6.8-2.4-.7-4.1-2-5.2-4-1.1 2.4-3.1 4.2-6 5.5Z" fill="#62462f" />
        <path d="M21 5.5h13a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-5l-4.2 4v-4h-3.8a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3Z" fill="#d9ddde" />
        <path d="M26.2 10.2a2.2 2.2 0 1 1 3.6 1.7c-1.1.8-1.7 1.1-1.7 2.2m.1 2.4h.1" stroke="#50575a" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M8.8 14h.1m4.3 0h.1" stroke="#493a31" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className={iconSize}>
      <path d="M5 7.2c4.9-.5 10.6.4 17.8-.1M5 14c5.7.3 10.5-.4 17.9.2M5.2 20.9c5.2-.4 11.4.3 17.5-.1" stroke="#f4f5f5" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

function ProfileNavIcon() {
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadAvatar() {
      try {
        const supabase = createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) return;
        const { data, error } = await supabase
          .from("profiles")
          .select("avatar_url")
          .eq("id", user.id)
          .maybeSingle();
        if (error) throw error;
        if (active) setAvatarSrc(getProfileAvatarSrc(user.id, data?.avatar_url));
      } catch (error) {
        console.error("Profilbild für die Navigation konnte nicht geladen werden:", error);
      }
    }
    void loadAvatar();
    return () => { active = false; };
  }, []);

  if (avatarSrc) {
    return (
      // The avatar helper returns either a same-origin proxy URL or a user-provided HTTPS URL.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarSrc}
        alt=""
        aria-hidden="true"
        onError={() => setAvatarSrc(null)}
        className="h-5 w-5 rounded-full border border-white/20 object-cover"
      />
    );
  }

  return <ProfileAvatarPlaceholder className="h-5 w-5" />;
}

function SupplementalNavIcon({ kind }: { kind: SupplementalIconKind }) {
  if (kind === "friends") return <MobileNavIcon kind="friends" compact />;
  if (kind === "profile") return <ProfileNavIcon />;
  if (kind === "settings") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <g fill="#c5cacc">
          <circle cx="12" cy="12" r="7.5" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(45 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(90 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(135 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(180 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(225 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(270 12 12)" />
          <rect x="10.4" y="1.1" width="3.2" height="8" rx="1" transform="rotate(315 12 12)" />
        </g>
        <circle cx="12" cy="12" r="3.4" fill="#262a2c" />
      </svg>
    );
  }
  if (kind === "privacy") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M4.5 5.8h15A1.7 1.7 0 0 1 21.2 7.5v9A1.7 1.7 0 0 1 19.5 18.2h-15a1.7 1.7 0 0 1-1.7-1.7v-9a1.7 1.7 0 0 1 1.7-1.7Z" fill="#e8c29f" stroke="#b58a6b" strokeWidth="1.1" />
        <path d="m3.4 7 8.6 6.6L20.6 7M3.8 17l6.4-5m10 5-6.4-5" stroke="#9a7257" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="13.5" r="2.1" fill="#d83b3b" stroke="#982626" strokeWidth=".7" />
      </svg>
    );
  }
  if (kind === "support") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.56 3.58.56a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.19 2.46.56 3.58a1 1 0 0 1-.25 1.01l-2.19 2.2Z" fill="#e8c29f" stroke="#9a7257" strokeWidth=".8" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M5 2.5h9l5 5V21H5V2.5Z" fill="#f4f5f5" />
      <path d="M14 2.5v5h5" fill="#c5cacc" />
      <path d="M8 11c2-1.5 4 .9 6-.5s2.5-.7 3.5-.4M8 14.5c2-1.5 4 .9 6-.5s2.5-.7 3.5-.4M8 18c2-1.5 4 .9 6-.5s2.5-.7 3.5-.4" stroke="#81888c" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function MobileNavLink({ href, label, kind, active }: { href: string; label: string; kind: MobileIconKind; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition duration-200 ${active ? "bg-white/[0.05] text-[#fffef9]" : "text-white/80 hover:bg-white/[0.04] hover:text-white"}`}
    >
      <span><MobileNavIcon kind={kind} /></span>
      <span className={`text-[9px] font-bold tracking-[0.12em] ${active ? "text-[#fffef9]" : "text-white/80"}`}>{label}</span>
    </Link>
  );
}

function DesktopNavLink({ href, label, kind, active }: { href: string; label: string; kind: MobileIconKind; active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors duration-200 ${active ? "bg-white/[0.05] font-bold text-[#fffef9]" : "font-medium text-white/80 hover:bg-white/[0.04] hover:text-white"}`}
    >
      <span className="shrink-0">
        <MobileNavIcon kind={kind} compact />
      </span>
      <span className="tracking-[0.12em]">{label}</span>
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
    || pathname === "/impressum"
    || pathname === "/datenschutz"
    || pathname === "/support"
    || pathname === "/installieren";
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [desktopMoreState, setDesktopMoreState] = useState<{ pathname: string; expanded: boolean } | null>(null);
  const [homePanel, setHomePanel] = useState<HomeHeaderPanel>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    async function loadAuthState() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (active) setAuthenticated(Boolean(user));
      } catch {
        if (active) setAuthenticated(false);
      }
    }
    void loadAuthState();
    return () => { active = false; };
  }, [pathname]);

  const protectedHrefs = new Set([
    "/analyse",
    "/taktik",
    "/lernen",
    "/repertoire",
    "/freunde",
    "/profile",
    "/einstellungen",
    "/bot",
    "/play",
    "/online",
    "/partien",
    "/verein",
  ]);

  function getNavigationHref(href: string) {
    if (authenticated !== false) return href;
    const [route] = href.split(/[?#]/);
    return protectedHrefs.has(route) ? `/login?next=${encodeURIComponent(href)}` : href;
  }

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
    const href = getNavigationHref(item.href);
    return (
      <Link
        key={item.href}
        href={href}
        onClick={() => {
          setOpen(false);
        }}
        aria-current={active ? "page" : undefined}
        className={`group flex items-center justify-between rounded-lg px-4 py-2.5 text-sm transition-all duration-200 hover:translate-x-1 ${nested ? "ml-3 border-l border-white/10 pl-4" : ""} ${active ? "font-bold text-[#fffef9]" : "font-medium text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
      >
        <span className="flex min-w-0 items-center gap-3">
          {item.icon && (
            <span className="grid h-6 w-6 shrink-0 place-items-center">
              <SupplementalNavIcon kind={item.icon} />
            </span>
          )}
          <span>{item.label}</span>
        </span>
      </Link>
    );
  }

  const supplementalNavigation = (
    <>
      {navLink({ label: "Freunde", href: "/freunde", icon: "friends" })}
      {navLink({ label: "Profil", href: "/profile", icon: "profile" })}
      {navLink({ label: "Einstellungen", href: "/einstellungen", icon: "settings" })}
      <div className="mt-2 border-t border-white/10 pt-2">
        {navLink({ label: "Impressum", href: "/impressum", icon: "imprint" })}
        {navLink({ label: "Datenschutz", href: "/datenschutz", icon: "privacy" })}
        {navLink({ label: "Support", href: "/support", icon: "support" })}
      </div>
      <div className="mt-2 border-t border-white/10 pt-2">
        <InstallAppLink className="flex items-center justify-between rounded-lg px-4 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/[0.04] hover:text-white">App installieren</InstallAppLink>
      </div>
    </>
  );
  const moreActive = open || supplementalPathActive;
  const desktopMoreExpanded = desktopMoreState?.pathname === pathname
    ? desktopMoreState.expanded
    : supplementalPathActive;

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 grid h-14 grid-cols-[1fr_auto_1fr] items-center border-b border-white/[0.08] bg-[#000000] px-3 md:hidden">
        <HomeHeaderActionButton panel="socials" onClick={() => setHomePanel("socials")} className="justify-self-start" />
        <Link href="/" aria-label="CHESSCAGE Startseite" className="flex items-center gap-2 font-semibold tracking-tight text-white"><img src="/logo.png" alt="" className="h-8 w-8 rounded-lg object-cover" /><span className="text-sm tracking-[0.12em]"><span>CHESS</span><span className="text-[#d4af37]">CAGE</span></span></Link>
        <HomeHeaderActionButton panel="news" onClick={() => setHomePanel("news")} className="justify-self-end" />
      </div>

      {open && <button type="button" aria-label="Menü schließen" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />}
      <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.08] bg-[#000000] px-4 py-5 shadow-2xl shadow-black/30 transition-transform duration-300 ease-out md:w-72 md:translate-x-0`}>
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
            <DesktopNavLink href={getNavigationHref("/")} label="START" kind="start" active={pathname === "/"} />
            <DesktopNavLink href={getNavigationHref("/analyse")} label="ANALYSE" kind="analysis" active={analysisActive} />
            <DesktopNavLink href={getNavigationHref("/taktik")} label="TAKTIK" kind="tactics" active={tacticsActive} />
            <DesktopNavLink href={getNavigationHref("/lernen")} label="TRAINING" kind="training" active={trainingActive} />
          </div>
          <button
            type="button"
            onClick={() => setDesktopMoreState({ pathname, expanded: !desktopMoreExpanded })}
            aria-expanded={desktopMoreExpanded}
            aria-controls="desktop-more-navigation"
            className={`group hidden w-full items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 hover:translate-x-1 md:flex ${desktopMoreExpanded ? "bg-white/[0.05] font-bold text-[#fffef9]" : "font-medium text-neutral-300 hover:bg-white/[0.04] hover:text-white"}`}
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
        <MobileNavLink href={getNavigationHref("/")} label="START" kind="start" active={pathname === "/"} />
        <MobileNavLink href={getNavigationHref("/analyse")} label="ANALYSE" kind="analysis" active={analysisActive} />
        <MobileNavLink href={getNavigationHref("/taktik")} label="TAKTIK" kind="tactics" active={tacticsActive} />
        <MobileNavLink href={getNavigationHref("/lernen")} label="TRAINING" kind="training" active={trainingActive} />
        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Mehr-Menü schließen" : "Weitere Bereiche öffnen"}
          aria-expanded={open}
          className={`group relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition duration-200 ${moreActive ? "bg-white/[0.05] text-[#fffef9]" : "text-white/80 hover:bg-white/[0.04] hover:text-white"}`}
        >
          <span className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110"><MobileNavIcon kind="more" /></span>
          <span className={`text-[9px] font-bold tracking-[0.12em] ${moreActive ? "text-[#fffef9]" : "text-white/80"}`}>MEHR</span>
        </button>
      </nav>
      <HomeHeaderPanelView panel={homePanel} onClose={() => setHomePanel(null)} />
    </>
  );
}
