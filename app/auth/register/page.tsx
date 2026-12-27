"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AuthBrandBackdrop } from "@/components/auth-brand-backdrop";
import { AuthMethodButtons } from "@/components/auth-method-buttons";
import { getSafeNextPath } from "@/lib/auth-next-path";
import { getUsernameModerationError } from "@/lib/username-moderation";
import { createClient } from "@/lib/supabase/client";

const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedUsername = username.trim();
    if (!usernamePattern.test(normalizedUsername)) {
      setMessage("Der Benutzername muss 3 bis 20 Zeichen haben und darf nur Buchstaben, Zahlen und _ enthalten.");
      return;
    }
    const moderationError = getUsernameModerationError(normalizedUsername);
    if (moderationError) {
      setMessage(moderationError);
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const { data, error } = await createClient().auth.signUp({
        email,
        password,
        options: { data: { username: normalizedUsername } },
      });
      if (error) {
        setMessage(error.message);
        return;
      }
      if (data.session) {
        const nextPath = getSafeNextPath(new URLSearchParams(window.location.search).get("next"));
        router.push(`/profile/setup?next=${encodeURIComponent(nextPath)}`);
        return;
      }
      setMessage("Registrierung erfolgreich. Bitte bestätige zuerst deine E-Mail. Danach kannst du dich einloggen.");
    } catch (error) {
      console.error("Registrierung fehlgeschlagen:", error);
      setMessage("Registrierung momentan nicht möglich. Bitte überprüfe deine Verbindung und versuche es erneut.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page relative isolate flex min-h-screen items-center overflow-hidden bg-slate-950 px-5 py-12 text-white">
      <AuthBrandBackdrop />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white">
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8 w-8 rounded-lg object-cover" />
          Zu CHESSCAGE
        </Link>
        <section className="rounded-2xl border border-white/10 bg-[#090b0e]/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight">Account erstellen</h1>
          <p className="mt-2 text-slate-400">Wähle zuerst deinen CHESSCAGE-Benutzernamen.</p>
          <form onSubmit={handleRegister} className="mt-7 space-y-5">
                <div>
                  <label htmlFor="register-username" className="mb-2 block text-sm font-medium text-slate-200">Benutzername</label>
                  <input
                    id="register-username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[a-zA-Z0-9_]{3,20}"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-[#d4af37]"
                    placeholder="Dein Benutzername"
                  />
                </div>
                <div>
                  <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-slate-200">E-Mail</label>
                  <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-[#d4af37]"
                    placeholder="deine@email.de"
                  />
                </div>
                <div>
                  <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-slate-200">Passwort</label>
                  <input
                    id="register-password"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={6}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none transition focus:border-[#d4af37]"
                    placeholder="Mindestens 6 Zeichen"
                  />
                </div>
                <button type="submit" disabled={loading} className="w-full rounded-lg bg-[#d4af37] px-4 py-3 font-semibold text-slate-950 transition hover:bg-[#e5c451] disabled:opacity-50">
                  {loading ? "Erstelle Account..." : "Account erstellen"}
                </button>
          </form>
          <div className="my-6 border-t border-slate-800" />
          <p className="mb-3 text-center text-sm text-neutral-400">Andere Anmeldemöglichkeiten</p>
          <AuthMethodButtons showEmailAction={false} setMessage={setMessage} />
          <p className="mt-6 border-t border-slate-800 pt-5 text-sm text-slate-400">
            Schon registriert? <Link href="/login" className="font-medium text-slate-200 underline underline-offset-4 hover:text-[#e5c451]">Einloggen</Link>
          </p>
          {message && <p role="status" className="mt-6 rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-300">{message}</p>}
        </section>
      </div>
    </main>
  );
}
