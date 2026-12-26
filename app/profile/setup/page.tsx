"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { toLearningSkillLevel, type RatingSkillLevel } from "@/lib/learning-paths";
import { getUsernameModerationError } from "@/lib/username-moderation";

const levels = [
  { id: "novice", label: "Einsteiger", elo: 300, detail: "Ich fange gerade mit Schach an und lerne die Regeln." },
  { id: "beginner", label: "Anfänger", elo: 800, detail: "Ich kenne die Regeln und beginne, einfache Pläne zu erkennen." },
  { id: "casual", label: "Gelegenheitsspieler", elo: 1000, detail: "Ich spiele gelegentlich und kenne die Grundlagen." },
  { id: "intermediate", label: "Fortgeschritten", elo: 1300, detail: "Ich spiele regelmäßig und kenne einfache Taktiken." },
  { id: "advanced", label: "Erfahren", elo: 1600, detail: "Ich plane aktiv und erkenne viele taktische Motive." },
  { id: "expert", label: "Sehr stark", elo: 1900, detail: "Ich spiele auf hohem Vereins- oder Turnierniveau." },
  { id: "master", label: "Experte", elo: 2100, detail: "Ich berechne Varianten sicher und spiele auf sehr hohem Niveau." },
  { id: "elite", label: "Meisterstärke", elo: 2500, detail: "Ich spiele auf internationalem Spitzenniveau." },
];
const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

function isRatingSkillLevel(value: string): value is RatingSkillLevel {
  return ["novice", "beginner", "casual", "intermediate", "advanced", "expert", "master", "elite"].includes(value);
}

export default function ProfileSetupPage() {
  const [username, setUsername] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [step, setStep] = useState<"username" | "skill">("username");
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) { setUserId(null); setChecking(false); return; }
      setUserId(user.id);
      const { data } = await supabase.from("profiles").select("username").eq("id", user.id).maybeSingle();
      if (active && data?.username) setUsername(data.username);
      if (active && data?.username && new URLSearchParams(window.location.search).get("step") === "skill") {
        setStep("skill");
      }
      if (active) setChecking(false);
    }
    void load().catch(() => { if (active) { setMessage("Dein Profil konnte nicht geladen werden. Bitte lade die Seite neu."); setChecking(false); } });
    return () => { active = false; };
  }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMessage("");
    const name = username.trim();
    if (!usernamePattern.test(name)) { setMessage("Der Benutzername muss 3 bis 20 Zeichen haben und darf nur Buchstaben, Zahlen und _ enthalten."); return; }
    const moderationError = getUsernameModerationError(name);
    if (moderationError) { setMessage(moderationError); return; }
    if (step === "username") {
      setStep("skill");
      return;
    }
    if (!isRatingSkillLevel(skillLevel)) { setMessage("Bitte wähle deine Spielstärke aus."); return; }
    if (!userId) { setMessage("Bitte melde dich zuerst an."); return; }
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: profileError } = await supabase.from("profiles").upsert({ id: userId, username: name }, { onConflict: "id" });
      if (profileError) {
        setMessage(profileError.code === "23505"
          ? "Dieser Benutzername ist bereits vergeben."
          : profileError.message.includes("nicht erlaubt")
            ? "Dieser Benutzername ist nicht erlaubt. Bitte wähle einen anderen."
            : "Dein Profil konnte nicht gespeichert werden.");
        return;
      }
      const { error: learningPathError } = await supabase.rpc("set_my_learning_path_level", {
        p_skill_level: toLearningSkillLevel(skillLevel),
      });
      if (learningPathError) { setMessage("Dein Profil wurde gespeichert, aber die Lernstufe konnte nicht gesichert werden. Bitte versuche es erneut."); return; }
      const { error: placementError } = await supabase.rpc("set_online_rating_placement", { p_skill_level: skillLevel });
      if (placementError) { setMessage("Der Name wurde gespeichert, aber die Einstufung konnte nicht gesichert werden. Bitte versuche es erneut."); return; }
      window.dispatchEvent(new CustomEvent("online-rating-placement-complete"));
      const next = new URLSearchParams(window.location.search).get("next");
      const nextPath = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      window.location.replace(nextPath);
    } catch { setMessage("Der Server ist gerade nicht erreichbar. Bitte versuche es erneut."); }
    finally { setLoading(false); }
  }

  return (
    <main className="flex min-h-screen items-center bg-black px-4 py-10 text-white sm:px-6">
      <div className="mx-auto w-full max-w-xl rounded-3xl border border-[#d4af37]/20 bg-gradient-to-br from-neutral-900 via-neutral-950 to-black p-6 shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:p-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" aria-label="CHESSCAGE Startseite" className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.12em] text-white transition hover:text-slate-200">
            <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 rounded-lg object-cover" priority />
            <span>CHESS<span className="text-[#d4af37]">CAGE</span></span>
          </Link>
          <span aria-label={step === "username" ? "Schritt 1 von 2" : "Schritt 2 von 2"} className="font-mono text-xs font-medium tracking-widest text-[#d4af37]">
            {step === "username" ? "01" : "02"} <span className="text-neutral-600">/ 02</span>
          </span>
        </div>
        <div aria-hidden="true" className="mb-9 h-1 overflow-hidden rounded-full bg-white/10">
          <div className={"h-full rounded-full bg-gradient-to-r from-[#b89426] to-[#f0d477] transition-all duration-300 " + (step === "username" ? "w-1/2" : "w-full")} />
        </div>
        {checking ? (
          <p className="mt-8 text-slate-300" role="status">Profil wird geladen …</p>
        ) : !userId ? (
          <div className="mt-8">
            <p className="text-slate-300">Melde dich an, damit wir die Angaben deinem Account zuordnen können.</p>
            <Link href="/login" className="mt-5 inline-flex rounded-lg bg-emerald-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-emerald-300">Zum Login</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-7">
            {step === "username" ? <div>
              <h1 className="mb-7 text-3xl font-semibold tracking-tight sm:text-4xl">Wähle einen Benutzernamen</h1>
              <label htmlFor="username" className="mb-2 block text-sm font-medium text-neutral-200">Benutzername</label>
              <input id="username" value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={20} required autoComplete="nickname" className="min-h-13 w-full rounded-xl border border-neutral-700 bg-black/50 px-4 py-3 outline-none transition placeholder:text-neutral-600 focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20" />
              <p className="mt-2 text-sm text-neutral-500">3–20 Zeichen, Buchstaben, Zahlen und Unterstriche.</p>
              <button type="submit" disabled={loading || !username.trim()} className="mt-8 min-h-13 w-full rounded-xl bg-[#d4af37] px-5 py-3 font-semibold text-black shadow-lg shadow-[#d4af37]/10 transition hover:bg-[#e5c451] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d477] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-45">Weiter</button>
            </div> : <>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Spielstärke</h1>
              <fieldset>
                <legend className="sr-only">Spielstärke</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {levels.map((level) => (
                    <label key={level.id} className={"flex cursor-pointer gap-3 rounded-xl border p-4 transition " + (skillLevel === level.id ? "border-[#d4af37] bg-[#d4af37]/10 shadow-[inset_0_0_0_1px_rgba(212,175,55,0.12)]" : "border-neutral-800 bg-black/30 hover:border-neutral-600")}>
                      <input type="radio" name="skill-level" value={level.id} checked={skillLevel === level.id} onChange={() => setSkillLevel(level.id)} required className="mt-1 accent-[#d4af37]" />
                      <span><strong>{level.label} · {level.elo} Elo</strong><span className="mt-1 block text-xs leading-5 text-neutral-400">{level.detail}</span></span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <button type="submit" disabled={loading || !skillLevel} className="min-h-13 w-full rounded-xl bg-[#d4af37] px-5 py-3 font-semibold text-black shadow-lg shadow-[#d4af37]/10 transition hover:bg-[#e5c451] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d477] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-45">{loading ? "Wird gespeichert …" : "Speichern"}</button>
            </>}
          </form>
        )}
        {message && <p role="alert" className="mt-5 rounded-lg border border-rose-900 bg-rose-950/40 p-4 text-sm text-rose-200">{message}</p>}
      </div>
    </main>
  );
}
