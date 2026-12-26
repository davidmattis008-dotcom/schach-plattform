"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { formatLastSeen } from "@/lib/format-last-seen";
import { getProfileAvatarSrc } from "@/lib/profile-avatar";
import { ProfileAvatarPlaceholder } from "@/components/profile-avatar-placeholder";
import { FriendsNavIcon } from "@/components/friends-nav-icon";
import { getCountryFlag, getCountryName } from "@/lib/profile-countries";
import { createClient } from "@/lib/supabase/client";
import {
  ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT,
  ACCOUNT_PROGRESS_OWNER_KEY,
  ACCOUNT_PROGRESS_UPDATED_EVENT,
} from "@/lib/account-progress";

type DashboardProfile = {
  username: string;
};

type DashboardFriend = {
  id: string;
  username: string;
  avatar_url?: string | null;
  last_seen_at?: string | null;
  country_code?: string | null;
  dwz?: number | null;
  fide_elo?: number | null;
  online_elo?: number | null;
};

type LoadState = {
  loading: boolean;
  error: string;
};

function isDashboardFriend(value: unknown): value is DashboardFriend {
  if (!value || typeof value !== "object") return false;
  const friend = value as Partial<DashboardFriend>;
  const ratingFields = ["dwz", "fide_elo", "online_elo"] as const;
  return typeof friend.id === "string"
    && typeof friend.username === "string"
    && (friend.country_code === undefined || friend.country_code === null || typeof friend.country_code === "string")
    && ratingFields.every((field) => friend[field] === undefined || friend[field] === null || (typeof friend[field] === "number" && Number.isInteger(friend[field])));
}

function hasProfileDetails(friend: DashboardFriend) {
  return ["country_code", "dwz", "fide_elo", "online_elo"].every((key) =>
    Object.prototype.hasOwnProperty.call(friend, key),
  );
}

function AvatarImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  // Avatar sources can be arbitrary HTTPS URLs or the authenticated same-origin proxy.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={80} height={80} loading="lazy" decoding="async" className={className} />;
}

const publicPillars = [
  { label: "ANALYSE", href: "/analyse", number: "1" },
  { label: "TAKTIK", href: "/taktik", number: "2" },
  { label: "TRAINING", href: "/lernen", number: "3" },
  { label: "FREUNDE", href: "/freunde", number: "4" },
  { label: "PROFIL", href: "/profile", number: "5" },
] as const;

export function HomeProfileFriends({
  onAccountProgressReady,
  children,
}: {
  onAccountProgressReady: (ready: boolean) => void;
  children: ReactNode;
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<DashboardProfile | null>(null);
  const [profileState, setProfileState] = useState<LoadState>({ loading: true, error: "" });
  const [friends, setFriends] = useState<DashboardFriend[]>([]);
  const [friendsState, setFriendsState] = useState<LoadState>({ loading: true, error: "" });
  const [progressOwner, setProgressOwner] = useState<string | null | undefined>(undefined);
  const progressReady = !authLoading
    && progressOwner !== undefined
    && (progressOwner === null || progressOwner === userId);

  useEffect(() => {
    onAccountProgressReady(progressReady);
  }, [onAccountProgressReady, progressReady]);

  useEffect(() => {
    function refreshProgressOwner() {
      try {
        setProgressOwner(localStorage.getItem(ACCOUNT_PROGRESS_OWNER_KEY));
      } catch (error) {
        console.error("Kontozuordnung des Lernfortschritts konnte nicht gelesen werden:", error);
        setProgressOwner("");
      }
    }

    refreshProgressOwner();
    window.addEventListener(ACCOUNT_PROGRESS_UPDATED_EVENT, refreshProgressOwner);
    window.addEventListener(ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT, refreshProgressOwner);
    window.addEventListener("storage", refreshProgressOwner);
    return () => {
      window.removeEventListener(ACCOUNT_PROGRESS_UPDATED_EVENT, refreshProgressOwner);
      window.removeEventListener(ACCOUNT_PROGRESS_LOCAL_CHANGE_EVENT, refreshProgressOwner);
      window.removeEventListener("storage", refreshProgressOwner);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function loadProfile(id: string) {
      const { data, error } = await supabase.from("profiles").select("username").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    }

    async function loadFriends() {
      const { data, error } = await supabase.rpc("get_my_friends");
      if (error) throw error;
      const friends = ((data ?? []) as unknown[]).filter(isDashboardFriend);
      return Promise.all(friends.map(async (friend, index) => {
        if (index >= 4 || hasProfileDetails(friend)) return friend;

        const { data: profileData, error: profileError } = await supabase.rpc("get_public_profile", {
          p_username: friend.username,
        });
        if (profileError) {
          console.error("Profilangaben eines Dashboard-Freundes konnten nicht geladen werden:", profileError);
          return friend;
        }

        const publicProfile = Array.isArray(profileData) ? profileData[0] : null;
        if (!isDashboardFriend(publicProfile) || publicProfile.id !== friend.id) return friend;
        return {
          ...friend,
          country_code: publicProfile.country_code ?? null,
          dwz: publicProfile.dwz ?? null,
          fide_elo: publicProfile.fide_elo ?? null,
          online_elo: publicProfile.online_elo ?? null,
        };
      }));
    }

    async function loadDashboard() {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        if (!user) {
          if (active) {
            setProfileState({ loading: false, error: "Melde dich an, um dein persönliches Profil zu sehen." });
            setFriendsState({ loading: false, error: "Melde dich an, um deine Freunde zu sehen." });
          }
          return;
        }
        if (active) setUserId(user.id);

        const [profileResult, friendsResult] = await Promise.allSettled([
          loadProfile(user.id),
          loadFriends(),
        ]);
        if (!active) return;

        if (profileResult.status === "fulfilled") {
          const value = profileResult.value;
          setProfile(value && typeof value.username === "string"
            ? { username: value.username }
            : null);
          setProfileState({ loading: false, error: "" });
        } else {
          console.error("Dashboard-Profil konnte nicht geladen werden:", profileResult.reason);
          setProfileState({ loading: false, error: "Profilinformationen sind derzeit nicht verfügbar." });
        }

        if (friendsResult.status === "fulfilled") {
          setFriends(friendsResult.value);
          setFriendsState({ loading: false, error: "" });
        } else {
          console.error("Dashboard-Freunde konnten nicht geladen werden:", friendsResult.reason);
          setFriendsState({ loading: false, error: "Freundesdaten konnten nicht geladen werden." });
        }
      } catch (error) {
        console.error("Dashboard-Anmeldedaten konnten nicht geladen werden:", error);
        if (active) {
          setProfileState({ loading: false, error: "Profilinformationen sind derzeit nicht verfügbar." });
          setFriendsState({ loading: false, error: "Freundesdaten konnten nicht geladen werden." });
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    void loadDashboard();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const supabase = createClient();

    async function refreshFriends() {
      if (document.visibilityState !== "visible") return;
      try {
        const { data, error } = await supabase.rpc("get_my_friends");
        if (error) throw error;
        if (active) {
          setFriends(((data ?? []) as unknown[]).filter(isDashboardFriend));
          setFriendsState({ loading: false, error: "" });
        }
      } catch (error) {
        console.error("Dashboard-Freundesstatus konnte nicht aktualisiert werden:", error);
      }
    }

    const interval = window.setInterval(() => void refreshFriends(), 60_000);
    document.addEventListener("visibilitychange", refreshFriends);
    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshFriends);
    };
  }, [userId]);

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <header className="dashboard-enter min-w-0">
        <h1 className="whitespace-nowrap text-[clamp(0.875rem,5.2vw,1.875rem)] font-bold leading-tight tracking-tight text-white">
          Hallo{profile?.username ? `, ${profile.username}` : ""}!
        </h1>
        {profileState.error
          ? <p className="mt-1 text-xs text-neutral-500" role="status">{profile?.username ? "" : "Erkunde CHESSCAGE öffentlich und melde dich an, sobald du eine Funktion nutzt."}</p>
          : !profileState.loading && !profile?.username
            ? <p className="mt-1 text-xs text-neutral-500">Profilname noch nicht hinterlegt · <Link href="/profile/setup" className="underline underline-offset-2 hover:text-white">Profil einrichten</Link></p>
            : null}
        {!authLoading && !userId && (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/auth/register" className="inline-flex min-h-11 items-center rounded-xl bg-[#d4af37] px-5 py-2.5 text-sm font-bold text-[#17140b] transition hover:bg-[#e6c75b]">Registrieren</Link>
            <Link href="/login" className="inline-flex min-h-11 items-center rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/[0.08] px-5 py-2.5 text-sm font-bold text-[#f0d978] transition hover:border-[#d4af37]/70 hover:bg-[#d4af37]/[0.14]">Anmelden</Link>
          </div>
        )}
      </header>

      <nav aria-label="Fünf Bereiche von CHESSCAGE" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
        {publicPillars.map((pillar) => {
          const href = !authLoading && !userId
            ? `/login?next=${encodeURIComponent(pillar.href)}`
            : pillar.href;
          return (
            <Link
              key={pillar.label}
              href={href}
              className="group flex min-h-24 items-end justify-between rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-3 text-left shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition hover:-translate-y-0.5 hover:border-[#d4af37]/40 hover:bg-[#111315] md:min-h-28 md:p-4"
            >
              <span className="text-xs font-bold tracking-[0.14em] text-neutral-200 group-hover:text-white">{pillar.label}</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-sm font-bold tabular-nums text-[#e7c95c]">{pillar.number}</span>
            </Link>
          );
        })}
      </nav>

      {children}

      <section aria-labelledby="friends-heading" className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id="friends-heading" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
            <FriendsNavIcon compact />
            Freunde
          </h2>
          <Link href="/freunde" className="shrink-0 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-white/[0.05] hover:text-[#e7c95c]">
            Alle ansehen <span aria-hidden="true">→</span>
          </Link>
        </div>
        {friendsState.loading ? (
          <p role="status" className="mt-4 text-sm text-neutral-400">Freunde werden geladen …</p>
        ) : friendsState.error ? (
          <p role="status" className="mt-4 text-sm text-amber-100/80">{friendsState.error}</p>
        ) : friends.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-[#d4af37]/20 bg-white/[0.02] p-4">
            <p className="text-sm text-neutral-300">Noch keine Freunde in deiner Liste.</p>
            <Link href="/freunde" className="mt-2 inline-flex text-xs font-semibold text-[#e7c95c] underline underline-offset-4">Freunde finden</Link>
          </div>
        ) : (
          <ul className="mt-3 divide-y divide-white/[0.07]">
            {friends.slice(0, 4).map((friend) => {
              const image = getProfileAvatarSrc(friend.id, friend.avatar_url ?? null);
              const lastSeen = formatLastSeen(friend.last_seen_at);
              const isOnline = lastSeen === "Gerade online";
              const profileDetails = [
                friend.country_code
                  ? { key: "country", value: getCountryFlag(friend.country_code), label: `Land: ${getCountryName(friend.country_code)}` }
                  : { key: "country", value: "Land —" },
                { key: "dwz", value: `DWZ ${typeof friend.dwz === "number" ? friend.dwz : "—"}` },
                { key: "fide-elo", value: `FIDE-Elo ${typeof friend.fide_elo === "number" ? friend.fide_elo : "—"}` },
                { key: "online-elo", value: `Online-Elo ${typeof friend.online_elo === "number" ? friend.online_elo : "—"}` },
              ];
              return (
                <li key={friend.id}>
                  <Link href={`/profile/${encodeURIComponent(friend.username)}`} className="group -mx-2 flex items-center gap-3 rounded-xl bg-white/[0.05] px-2 py-3 transition-colors hover:bg-white/[0.08]">
                    {image
                      ? <AvatarImage src={image} alt="" className="h-11 w-11 shrink-0 rounded-full border border-[#d4af37]/15 bg-neutral-900 object-cover" />
                      : <ProfileAvatarPlaceholder className="h-11 w-11 shrink-0 rounded-full border border-[#d4af37]/15" />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-neutral-100 transition-colors group-hover:text-white">{friend.username}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#fffef9]">
                        {profileDetails.map((detail) => (
                          <span key={detail.key} aria-label={"label" in detail ? detail.label : undefined} title={"label" in detail ? detail.label : undefined}>
                            {detail.value}
                          </span>
                        ))}
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-[11px] text-neutral-500">
                        <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${isOnline ? "bg-emerald-400" : "bg-neutral-600"}`} />
                        <span>{lastSeen}</span>
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-lg text-neutral-600 transition-transform group-hover:translate-x-1 group-hover:text-[#e7c95c]">›</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
