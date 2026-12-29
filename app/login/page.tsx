"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { AuthBrandBackdrop } from "@/components/auth-brand-backdrop";
import { AuthMethodButtons } from "@/components/auth-method-buttons";
import { getSafeNextPath } from "@/lib/auth-next-path";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailMode, setEmailMode] = useState(false);
  const identifierInputRef = useRef<HTMLInputElement>(null);
  const visibleMessage = message || (searchParams.get("error") === "oauth"
    ? "Die Anmeldung konnte nicht abgeschlossen werden. Bitte versuche es erneut oder nutze eine andere Anmeldemethode."
    : searchParams.get("error") === "auth-unavailable"
      ? "Dein Anmeldestatus kann gerade nicht überprüft werden. Diese Meldung sagt nicht aus, ob dein Konto existiert oder ob eine Registrierung abgeschlossen wurde. Bitte lade die Seite neu und versuche es in ein paar Minuten erneut. Wenn du dich gerade registriert hast, prüfe dein Postfach auf eine Bestätigungs-E-Mail."
      : "");

  useEffect(() => {
    if (!emailMode) return;
    identifierInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    identifierInputRef.current?.focus({ preventScroll: true });
  }, [emailMode]);

  function getNextPath() {
    return getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const supabase = createClient();
      const usesEmail = identifier.includes("@");
      if (emailMode && !usesEmail) {
        setMessage("Bitte gib deine E-Mail-Adresse ein.");
        return;
      }
      if (usesEmail) {
        const { error } = await supabase.auth.signInWithPassword({
          email: identifier.trim(),
          password,
        });
        if (error) {
          setMessage("Anmeldung fehlgeschlagen. Prüfe Benutzername oder E-Mail-Adresse und dein Passwort.");
          return;
        }
      } else {
        const response = await fetch("/api/auth/username-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: identifier.trim(), password }),
        });
        const result: unknown = await response.json().catch(() => null);
        if (!response.ok || !result || typeof result !== "object" ||
          !("access_token" in result) || typeof result.access_token !== "string" ||
          !("refresh_token" in result) || typeof result.refresh_token !== "string") {
          setMessage(
            result && typeof result === "object" && "error" in result && typeof result.error === "string"
              ? result.error
              : "Anmeldung fehlgeschlagen. Prüfe Benutzername und Passwort.",
          );
          return;
        }
        const { error } = await supabase.auth.setSession({
          access_token: result.access_token,
          refresh_token: result.refresh_token,
        });
        if (error) {
          console.error("Die Username-Anmeldesitzung konnte nicht gespeichert werden:", error);
          setMessage("Anmeldung momentan nicht möglich. Bitte versuche es erneut.");
          return;
        }
      }
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        setMessage("Login fehlgeschlagen.");
        return;
      }
      const { data: profile } = await supabase.from("profiles").select("id").eq("id", user.id).maybeSingle();
      const nextPath = getNextPath();
      window.location.replace(profile ? nextPath : `/profile/setup?next=${encodeURIComponent(nextPath)}`);
    } catch (error) {
      console.error("Login fehlgeschlagen:", error);
      setMessage("Anmeldung momentan nicht möglich. Bitte überprüfe deine Verbindung und versuche es erneut.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page relative isolate flex min-h-screen items-center overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-5 sm:py-10">
      <AuthBrandBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-sm">
        <Link href="/" aria-label="CHESSCAGE Startseite" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-white transition hover:text-slate-200"><Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg object-cover"/><span>CHESS<span className="text-[#d4af37]">CAGE</span></span></Link>
        <section className="parchment-paper rounded-2xl border p-5 shadow-2xl shadow-black/25 sm:p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Einloggen</h1>
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            {emailMode && (
              <button type="button" onClick={() => { setEmailMode(false); setIdentifier(""); setMessage(""); }} className="text-sm text-[#6b5438] underline underline-offset-4 transition hover:text-[#38291b]">Zur Benutzername-Anmeldung</button>
            )}
            <div>
              <label htmlFor="login-identifier" className="mb-2 block text-sm font-medium text-[#493722]">{emailMode ? "E-Mail-Adresse" : "Benutzername oder E-Mail-Adresse"}</label>
              <input ref={identifierInputRef} id="login-identifier" type={emailMode ? "email" : "text"} autoComplete={emailMode ? "email" : "username"} value={identifier} onChange={(e) => setIdentifier(e.target.value)} required className="w-full rounded-lg border border-[#9a7c54] bg-[#f7efd9] px-4 py-3 text-[#38291b] outline-none transition placeholder:text-[#806b50] focus:border-[#76521f]" placeholder={emailMode ? "deine@email.de" : "Benutzername oder E-Mail"} />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#493722]">Passwort</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-lg border border-[#9a7c54] bg-[#f7efd9] px-4 py-3 text-[#38291b] outline-none transition placeholder:text-[#806b50] focus:border-[#76521f]" placeholder="Dein Passwort" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#d4af37] px-4 py-3 font-semibold text-slate-950 transition hover:bg-[#e5c451] disabled:opacity-50">
              {loading ? "Einloggen..." : "Einloggen"}
            </button>
          </form>
          <p className="mt-4 text-sm text-[#6b5438]"><Link href="/forgot-password" className="underline hover:text-[#38291b]">Passwort vergessen?</Link></p>
          <div className="my-5 border-t border-[#745227]/25" />
          <AuthMethodButtons
            onEmailClick={() => { setEmailMode(true); setIdentifier(""); setMessage(""); }}
            showEmailAction={!emailMode}
            setMessage={setMessage}
          />
          <p className="mt-5 border-t border-[#745227]/25 pt-4 text-sm text-[#6b5438]">Noch kein Konto? <Link href="/auth/register" className="font-medium text-[#493722] underline underline-offset-4 hover:text-[#76521f]">Account erstellen</Link></p>
          {visibleMessage && <p role="alert" className="mt-6 rounded-xl border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-200">{visibleMessage}</p>}
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginForm /></Suspense>;
}
