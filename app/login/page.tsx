"use client";

import { Suspense, useState } from "react";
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
  const visibleMessage = message || (searchParams.get("error") === "oauth"
    ? "Die Anmeldung konnte nicht abgeschlossen werden. Bitte versuche es erneut oder nutze eine andere Anmeldemethode."
    : "");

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
      if (!emailMode && usesEmail) {
        setMessage("Bitte gib deinen CHESSCAGE-Benutzernamen ein oder wähle die E-Mail-Anmeldung.");
        return;
      }
      if (usesEmail) {
        const { error } = await supabase.auth.signInWithPassword({
          email: identifier.trim(),
          password,
        });
        if (error) {
          setMessage("Anmeldung fehlgeschlagen. Prüfe deine E-Mail-Adresse und dein Passwort.");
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
    <main className="auth-page relative isolate flex min-h-screen items-center overflow-hidden bg-slate-950 px-5 py-12 text-white">
      <AuthBrandBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link href="/" aria-label="CHESSCAGE Startseite" className="mb-7 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-white transition hover:text-slate-200"><Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg object-cover"/><span>CHESS<span className="text-[#d4af37]">CAGE</span></span></Link>
        <section className="rounded-2xl border border-white/10 bg-[#090b0e]/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight">Einloggen</h1>
          <p className="mt-2 text-slate-400">Melde dich zuerst mit deinem CHESSCAGE-Benutzernamen an.</p>
          <form onSubmit={handleLogin} className="mt-7 space-y-5">
            {emailMode && (
              <button type="button" onClick={() => { setEmailMode(false); setIdentifier(""); setMessage(""); }} className="text-sm text-neutral-400 underline underline-offset-4 transition hover:text-white">Zur Benutzername-Anmeldung</button>
            )}
            <div>
              <label htmlFor="login-identifier" className="mb-2 block text-sm font-medium text-slate-200">{emailMode ? "E-Mail-Adresse" : "Benutzername"}</label>
              <input id="login-identifier" type={emailMode ? "email" : "text"} autoComplete={emailMode ? "email" : "username"} value={identifier} onChange={(e) => setIdentifier(e.target.value)} required className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-[#d4af37]" placeholder={emailMode ? "deine@email.de" : "Dein Benutzername"} />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-200">Passwort</label>
              <input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition placeholder:text-slate-600 focus:border-[#d4af37]" placeholder="Dein Passwort" />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#d4af37] px-4 py-3 font-semibold text-slate-950 transition hover:bg-[#e5c451] disabled:opacity-50">
              {loading ? "Einloggen..." : "Einloggen"}
            </button>
          </form>
          <p className="mt-4 text-sm text-slate-400"><Link href="/forgot-password" className="underline hover:text-white">Passwort vergessen?</Link></p>
          <div className="my-6 border-t border-slate-800" />
          <p className="mb-3 text-center text-sm text-neutral-400">Weitere Anmeldemöglichkeiten</p>
          <AuthMethodButtons
            onEmailClick={() => { setEmailMode(true); setIdentifier(""); setMessage(""); }}
            showEmailAction={!emailMode}
            setMessage={setMessage}
          />
          <p className="mt-6 border-t border-slate-800 pt-5 text-sm text-slate-400">Noch kein Konto? <Link href="/auth/register" className="font-medium text-slate-200 underline underline-offset-4 hover:text-[#e5c451]">Account erstellen</Link></p>
          {visibleMessage && <p role="status" className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">{visibleMessage}</p>}
        </section>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginForm /></Suspense>;
}
