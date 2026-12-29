"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AuthBrandBackdrop } from "@/components/auth-brand-backdrop";
import { AuthMethodButtons } from "@/components/auth-method-buttons";
import { getSafeNextPath } from "@/lib/auth-next-path";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const nextPath = getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
      const emailRedirectTo = new URL("/auth/callback", window.location.origin);
      emailRedirectTo.searchParams.set("next", nextPath);
      const { data, error } = await createClient().auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: emailRedirectTo.toString() },
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      if (data.session) {
        router.push(`/profile/setup?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      setMessage("Registrierung erfolgreich. Bitte bestätige zuerst deine E-Mail. Danach richtest du in CHESSCAGE deinen Benutzernamen und deine Spielstärke ein.");
    } catch (error) {
      console.error("Registrierung fehlgeschlagen:", error);
      setMessage("Registrierung momentan nicht möglich. Bitte überprüfe deine Verbindung und versuche es erneut.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page relative isolate flex min-h-screen items-center overflow-hidden bg-slate-950 px-4 py-8 text-white sm:px-5 sm:py-10">
      <AuthBrandBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-sm">
        <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white">
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg object-cover" />
          Zu CHESSCAGE
        </Link>
        <section className="parchment-paper rounded-2xl border p-5 shadow-2xl shadow-black/25 sm:p-6">
          <h1 className="text-2xl font-semibold tracking-tight">Account erstellen</h1>
          <form onSubmit={handleRegister} className="mt-5 space-y-4">
            <div>
              <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-[#493722]">E-Mail</label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-lg border border-[#9a7c54] bg-[#f7efd9] px-4 py-3 text-[#38291b] outline-none transition placeholder:text-[#806b50] focus:border-[#76521f]"
                placeholder="deine@email.de"
              />
            </div>
            <div>
              <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-[#493722]">Passwort</label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                className="w-full rounded-lg border border-[#9a7c54] bg-[#f7efd9] px-4 py-3 text-[#38291b] outline-none transition placeholder:text-[#806b50] focus:border-[#76521f]"
                placeholder="Mindestens 6 Zeichen"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#d4af37] px-4 py-3 font-semibold text-slate-950 transition hover:bg-[#e5c451] disabled:opacity-50">
              {loading ? "Erstelle Account..." : "Account erstellen"}
            </button>
          </form>
          <div className="my-5 border-t border-[#745227]/25" />
          <AuthMethodButtons showEmailAction={false} setMessage={setMessage} />
          <p className="mt-5 border-t border-[#745227]/25 pt-4 text-sm text-[#6b5438]">
            Schon registriert? <Link href="/login" className="font-medium text-[#493722] underline underline-offset-4 hover:text-[#76521f]">Einloggen</Link>
          </p>
          {message && <p role="status" className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">{message}</p>}
        </section>
      </div>
    </main>
  );
}
