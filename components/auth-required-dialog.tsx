"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const publicRoutes = [
  "/",
  "/login",
  "/forgot-password",
  "/update-password",
  "/impressum",
  "/datenschutz",
  "/installieren",
  "/auth/register",
  "/auth/callback",
  "/sw.js",
  "/api/auth/username-login",
  "/api/auth/signout",
];

function safeNextPath(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

function requiresAuthentication(pathname: string) {
  return !publicRoutes.includes(pathname)
    && !pathname.startsWith("/_next/")
    && !/\.(?:png|jpg|jpeg|gif|webp|svg|ico)$/.test(pathname);
}

export function AuthRequiredDialog() {
  const pathname = usePathname();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [open, setOpen] = useState(false);
  const [nextPath, setNextPath] = useState("/");

  useEffect(() => {
    if (pathname === "/") {
      const frame = window.requestAnimationFrame(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get("auth") === "required") {
          setNextPath(safeNextPath(params.get("next")));
          setOpen(true);
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [pathname]);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    void supabase.auth.getUser()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) setAuthenticated(Boolean(data.user));
      })
      .catch((error: unknown) => {
        console.error("Anmeldestatus für geschützte Bereiche konnte nicht geprüft werden:", error);
        if (active) setAuthenticated(false);
      });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthenticated(Boolean(session?.user));
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    function handleProtectedLink(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target === "_blank") return;
      const destination = new URL(anchor.href, window.location.href);
      if (destination.origin !== window.location.origin || !requiresAuthentication(destination.pathname)) return;

      if (authenticated === true) return;
      event.preventDefault();
      const requestedPath = `${destination.pathname}${destination.search}${destination.hash}`;
      setNextPath(requestedPath);
      if (authenticated === false) {
        setOpen(true);
        return;
      }

      void createClient().auth.getUser()
        .then(({ data, error }) => {
          if (error) throw error;
          if (data.user) window.location.assign(destination.href);
          else setOpen(true);
        })
        .catch((error: unknown) => {
          console.error("Anmeldestatus beim Öffnen eines geschützten Bereichs konnte nicht geprüft werden:", error);
          setOpen(true);
        });
    }

    document.addEventListener("click", handleProtectedLink, true);
    return () => document.removeEventListener("click", handleProtectedLink, true);
  }, [authenticated]);

  const closeDialog = useCallback(() => {
    setOpen(false);
    if (pathname === "/" && new URLSearchParams(window.location.search).has("auth")) {
      window.history.replaceState({}, "", "/");
    }
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeDialog();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeDialog, open]);

  if (!open) return null;
  const next = encodeURIComponent(nextPath);

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <button type="button" aria-label="Fenster schließen" onClick={closeDialog} className="absolute inset-0 cursor-default" />
      <section role="dialog" aria-modal="true" aria-labelledby="auth-required-title" className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#111315] p-6 text-white shadow-2xl">
        <button type="button" aria-label="Fenster schließen" onClick={closeDialog} className="absolute right-3 top-3 rounded-lg px-2 py-1 text-xl text-neutral-400 transition hover:bg-white/10 hover:text-white">×</button>
        <h2 id="auth-required-title" className="pr-8 text-xl font-bold">Melde dich an oder registriere dich</h2>
        <p className="mt-2 text-sm leading-6 text-neutral-300">Für diesen Bereich brauchst du ein CHESSCAGE-Konto.</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link href={`/login?next=${next}`} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-neutral-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700">Anmelden</Link>
          <Link href={`/auth/register?next=${next}`} className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 bg-neutral-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700">Registrieren</Link>
        </div>
      </section>
    </div>
  );
}
