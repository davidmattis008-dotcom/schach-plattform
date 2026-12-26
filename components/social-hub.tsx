"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { QRCodeSVG } from "qrcode.react";
import { createClient } from "@/lib/supabase/client";
import { ONLINE_TIME_CONTROLS } from "@/app/online/protocol";
import { SelectMenu } from "@/components/select-menu";
import { formatLastSeen } from "@/lib/format-last-seen";
import { ProfileAvatarImage } from "@/components/profile-avatar-placeholder";
import { FriendsNavIcon } from "@/components/friends-nav-icon";
import { getCountryFlag, getCountryName } from "@/lib/profile-countries";
import { FriendQrScanner } from "@/components/friend-qr-scanner";
import { getFriendInviteText } from "@/lib/friend-invite-url";

type Person = {
  id: string;
  username: string;
  bio?: string;
  avatar_url?: string | null;
  last_seen_at?: string | null;
  country_code?: string | null;
  dwz?: number | null;
  fide_elo?: number | null;
  online_elo?: number | null;
};
type FriendRequest = { request_id: string; user_id: string; username: string; avatar_url: string | null; status: string; direction: "incoming" | "outgoing"; created_at: string };
type BlockedUser = { user_id: string; username: string; created_at: string };
type ChessChallenge = {
  challenge_id: string;
  challenger_id: string;
  challenged_id: string;
  challenger_username: string;
  challenged_username: string;
  initial_seconds: number;
  increment_seconds: number;
  status: "pending" | "accepted";
  created_at: string;
};

const subscribeToOrigin = () => () => {};
const getOriginSnapshot = () => window.location.origin;
const getServerOriginSnapshot = () => "";

function needsSocialMigrations(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = "code" in error && typeof error.code === "string" ? error.code : "";
  const message = "message" in error && typeof error.message === "string" ? error.message : "";
  return /PGRST202|PGRST204|42501/i.test(`${code} ${message}`);
}

function Avatar({ person, userId, size = "h-10 w-10" }: { person: Pick<Person, "username" | "avatar_url">; userId: string; size?: string }) {
  return <ProfileAvatarImage userId={userId} avatarUrl={person.avatar_url ?? null} alt="" className={`${size} rounded-full bg-slate-800 object-cover`} />;
}

export function SocialHub() {
  const [userId, setUserId] = useState<string | null>(null);
  const [friends, setFriends] = useState<Person[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [challenges, setChallenges] = useState<ChessChallenge[]>([]);
  const [challengeControlId, setChallengeControlId] = useState("5+3");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Person[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sharingInvite, setSharingInvite] = useState(false);
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteMenuOpen, setInviteMenuOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const origin = useSyncExternalStore(subscribeToOrigin, getOriginSnapshot, getServerOriginSnapshot);
  const registrationUrl = origin ? new URL("/auth/register", origin).toString() : "";
  const router = useRouter();
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);
  const getSupabase = useCallback(() => {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  }, []);

  const handleScannedInvite = useCallback((path: string) => {
    setScannerOpen(false);
    router.push(path);
  }, [router]);

  const loadFriends = useCallback(async () => {
    const supabase = getSupabase();
    const [{ data: friendData, error: friendError }, { data: requestData, error: requestError }] = await Promise.all([
      supabase.rpc("get_my_friends"),
      supabase.rpc("get_my_friend_requests"),
    ]);
    if (friendError) throw friendError;
    if (requestError) throw requestError;
    setFriends((friendData ?? []) as Person[]);
    setRequests((requestData ?? []) as FriendRequest[]);
  }, [getSupabase]);

  const loadBlockedUsers = useCallback(async () => {
    const { data, error: blockedError } = await getSupabase().rpc("list_my_blocked_users");
    if (blockedError) throw blockedError;
    setBlockedUsers((data ?? []) as BlockedUser[]);
  }, [getSupabase]);

  const loadChallenges = useCallback(async () => {
    const { data, error: challengeError } = await getSupabase().rpc("list_my_chess_challenges");
    if (challengeError) throw challengeError;
    setChallenges((data ?? []) as ChessChallenge[]);
  }, [getSupabase]);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const { data: { user } } = await getSupabase().auth.getUser();
        if (!active) return;
        setUserId(user?.id ?? null);
        if (user) await Promise.all([loadFriends(), loadBlockedUsers(), loadChallenges()]);
      } catch (loadError) {
        if (active) setError(needsSocialMigrations(loadError)
          ? "Die Community-Funktionen sind in der Datenbank noch nicht eingerichtet. Bitte wende die Supabase-Migrationen an."
          : "Freundesdaten konnten nicht geladen werden. Bitte lade die Seite neu.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void initialize();
    return () => { active = false; };
  }, [getSupabase, loadBlockedUsers, loadChallenges, loadFriends]);

  useEffect(() => {
    if (!userId) return;
    const refresh = () => {
      void loadChallenges().catch((challengeError) => {
        console.error("Freundschaftsherausforderungen konnten nicht aktualisiert werden:", challengeError);
      });
    };
    const interval = window.setInterval(refresh, 10000);
    return () => window.clearInterval(interval);
  }, [loadChallenges, userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    async function refreshFriendPresence() {
      if (document.visibilityState !== "visible") return;
      try {
        const { data, error: friendError } = await getSupabase().rpc("get_my_friends");
        if (friendError) throw friendError;
        if (active) setFriends((data ?? []) as Person[]);
      } catch (presenceError) {
        console.error("Freundesstatus konnte nicht aktualisiert werden:", presenceError);
      }
    }

    function refreshOnVisibility() {
      if (document.visibilityState === "visible") void refreshFriendPresence();
    }

    const interval = window.setInterval(() => void refreshFriendPresence(), 60_000);
    document.addEventListener("visibilitychange", refreshOnVisibility);
    return () => {
      active = false;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshOnVisibility);
    };
  }, [getSupabase, userId]);

  async function challengeFriend(friend: Person) {
    const control = ONLINE_TIME_CONTROLS.find((item) => item.id === challengeControlId);
    if (!control) return;
    setError("");
    try {
      const { error: challengeError } = await getSupabase().rpc("create_chess_challenge", {
        p_target_user_id: friend.id,
        p_initial_seconds: control.initialSeconds,
        p_increment_seconds: control.incrementSeconds,
      });
      if (challengeError) throw challengeError;
      setError(`Herausforderung an ${friend.username} gesendet (${control.label}).`);
      await loadChallenges();
    } catch (challengeError) {
      console.error("Schachherausforderung konnte nicht gesendet werden:", challengeError);
      setError(challengeError instanceof Error ? challengeError.message : "Herausforderung konnte nicht gesendet werden.");
    }
  }

  async function respondToChallenge(challenge: ChessChallenge, accept: boolean) {
    try {
      const { data, error: responseError } = await getSupabase().rpc("respond_chess_challenge", {
        p_challenge_id: challenge.challenge_id,
        p_accept: accept,
      });
      if (responseError) throw responseError;
      if (!accept) {
        setError("Herausforderung abgelehnt.");
        await loadChallenges();
        return;
      }
      const accepted = (data ?? [])[0] as {
        challenge_id: string;
        challenger_id: string;
        challenged_id: string;
        challenger_username: string;
        challenged_username: string;
        initial_seconds: number;
        increment_seconds: number;
      } | undefined;
      if (!accepted) throw new Error("Herausforderung angenommen, aber Partiedaten fehlen.");
      setChallenges((current) => current.filter((item) => item.challenge_id !== challenge.challenge_id));
      openChallenge(accepted);
    } catch (responseError) {
      console.error("Herausforderung konnte nicht beantwortet werden:", responseError);
      setError(responseError instanceof Error ? responseError.message : "Herausforderung konnte nicht beantwortet werden.");
    }
  }

  function openChallenge(challenge: {
    challenge_id: string;
    challenger_id: string;
    challenged_id: string;
    challenger_username: string;
    challenged_username: string;
    initial_seconds: number;
    increment_seconds: number;
  }) {
    if (!userId) return;
    const whiteId = `${challenge.challenge_id}_white`;
    const blackId = `${challenge.challenge_id}_black`;
    const white = userId === challenge.challenger_id;
    const params = new URLSearchParams({
      room: [whiteId, blackId].sort().join("_"),
      player: white ? whiteId : blackId,
      opponent: white ? blackId : whiteId,
      white: String(white),
      initial: String(challenge.initial_seconds),
      increment: String(challenge.increment_seconds),
      whiteName: challenge.challenger_username,
      blackName: challenge.challenged_username,
    });
    router.push("/online/partie?" + params.toString());
  }

  async function copyRegistrationLink() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(registrationUrl);
      } else {
        const input = document.createElement("textarea");
        input.value = registrationUrl;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.append(input);
        input.select();
        const copied = document.execCommand("copy");
        input.remove();
        if (!copied) throw new Error("Kopieren nicht möglich.");
      }
      setInviteMessage("Freundeslink wurde kopiert.");
    } catch (copyError) {
      console.error("Freundeslink konnte nicht kopiert werden:", copyError);
      setInviteMessage("Link konnte nicht kopiert werden. Bitte markiere und kopiere ihn manuell.");
    }
  }

  async function blockUser(person: Pick<Person, "id" | "username">) {
    if (!window.confirm(`${person.username} blockieren? Die Freundschaft wird entfernt.`)) return;
    try {
      const { error: blockError } = await getSupabase().rpc("block_user", { p_user_id: person.id });
      if (blockError) throw blockError;
      setError(`${person.username} wurde blockiert.`);
      await Promise.all([loadFriends(), loadBlockedUsers()]);
    } catch (blockError) {
      console.error("Nutzer konnte nicht blockiert werden:", blockError);
      setError("Nutzer konnte nicht blockiert werden. Wurde die Sicherheitsmigration angewendet?");
    }
  }

  async function unblockUser(user: BlockedUser) {
    try {
      const { error: unblockError } = await getSupabase().rpc("unblock_user", { p_user_id: user.user_id });
      if (unblockError) throw unblockError;
      setError(`${user.username} wurde entblockt. Eine entfernte Freundschaft muss neu angefragt werden.`);
      await loadBlockedUsers();
    } catch (unblockError) {
      console.error("Nutzer konnte nicht entblockt werden:", unblockError);
      setError("Blockierung konnte nicht aufgehoben werden.");
    }
  }

  async function searchProfiles(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setResults([]);
    const query = search.trim();
    if (query.length < 3) {
      setError("Gib mindestens drei Zeichen eines Spielernamens ein.");
      return;
    }
    setSearching(true);
    try {
      const { data, error: searchError } = await getSupabase().rpc("search_public_profiles", { p_query: query });
      if (searchError) throw searchError;
      setResults((data ?? []) as Person[]);
    } catch (searchError) {
      setError(needsSocialMigrations(searchError)
        ? "Die Spielersuche ist in der Datenbank noch nicht eingerichtet. Bitte wende die Supabase-Migrationen an."
        : "Spieler konnten nicht gesucht werden. Bitte prüfe den Benutzernamen und versuche es erneut.");
    } finally {
      setSearching(false);
    }
  }

  async function shareRegistrationLink() {
    setSharingInvite(true);
    setInviteMessage("");

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title: "CHESSCAGE",
          text: getFriendInviteText(registrationUrl),
          url: registrationUrl,
        });
        setInviteMessage("Einladung wurde geteilt.");
        return;
      }

      await copyRegistrationLink();
    } catch (shareError) {
      if (shareError instanceof Error && shareError.name === "AbortError") {
        setInviteMessage("Teilen abgebrochen.");
        return;
      }
      console.error("Einladungslink konnte nicht geteilt werden:", shareError);
      setInviteMessage("Einladungslink konnte nicht geteilt werden. Bitte versuche es erneut.");
    } finally {
      setSharingInvite(false);
    }
  }

  async function requestFriend(username: string) {
    try {
      const { error: requestError } = await getSupabase().rpc("request_friend", { p_username: username });
      if (requestError) {
        setError(requestError.message.includes("bereits eine Anfrage") ? "Für diesen Spieler besteht bereits eine Anfrage oder Freundschaft." : "Freundschaftsanfrage konnte nicht gesendet werden.");
        return;
      }
      setError(`Freundschaftsanfrage an ${username} gesendet.`);
      setResults((current) => current.filter((person) => person.username !== username));
      await loadFriends();
    } catch {
      setError("Freundschaftsanfrage konnte nicht gesendet werden. Bitte prüfe die Supabase-Migrationen und versuche es erneut.");
    }
  }

  async function respondToRequest(request: FriendRequest, accept: boolean) {
    const { error: responseError } = await getSupabase().rpc("respond_friend_request", { p_request_id: request.request_id, p_accept: accept });
    if (responseError) {
      setError("Die Freundschaftsanfrage konnte nicht aktualisiert werden.");
      return;
    }
    await loadFriends();
  }

  async function removeFriend(friend: Person) {
    const { error: removeError } = await getSupabase().rpc("remove_friend", { p_other_user_id: friend.id });
    if (removeError) {
      setError("Freund konnte nicht entfernt werden.");
      return;
    }
    await loadFriends();
  }

  const inviteText = getFriendInviteText(registrationUrl);
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(inviteText)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent("Einladung zu CHESSCAGE")}&body=${encodeURIComponent(inviteText)}`;

  return (
    <div className="mx-auto min-w-0 max-w-7xl space-y-6">
      <section className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:p-6">
        <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-white">
              <FriendsNavIcon compact />
              Dein Freundeslink
            </h2>
            <p className="mt-2 text-sm text-neutral-400">Scanne den QR-Code oder teile deinen Link, damit Freunde CHESSCAGE beitreten können.</p>
            <button type="button" onClick={() => void copyRegistrationLink()} disabled={!registrationUrl} className="mt-4 block w-full max-w-xl truncate rounded-xl border border-[#d4af37]/20 bg-black/40 px-4 py-3 text-left text-sm text-[#e7c95c] transition hover:border-[#d4af37]/50 hover:bg-white/[0.04] disabled:opacity-50" aria-label="Freundeslink kopieren">
              {registrationUrl || "Freundeslink wird geladen …"}
            </button>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setInviteMenuOpen((open) => !open)} aria-expanded={inviteMenuOpen} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-500">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M3.75 6.75A2.25 2.25 0 0 1 6 4.5h12a2.25 2.25 0 0 1 2.25 2.25v10.5A2.25 2.25 0 0 1 18 19.5H6a2.25 2.25 0 0 1-2.25-2.25V6.75Z" stroke="currentColor" strokeWidth="1.7" /><path d="m4.5 6 7.5 6 7.5-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Freunde einladen
              </button>
              <button type="button" onClick={() => setScannerOpen((open) => !open)} aria-expanded={scannerOpen} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#d4af37]/25 px-4 py-2.5 text-sm font-semibold text-[#e7c95c] transition hover:bg-white/[0.05]">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5"><path d="M4 8V5a1 1 0 0 1 1-1h3m8 0h3a1 1 0 0 1 1 1v3m0 8v3a1 1 0 0 1-1 1h-3m-8 0H5a1 1 0 0 1-1-1v-3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><path d="M8 8h3v3H8zm5 5h3v3h-3zm1-5h2m-8 8h2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                QR-Code scannen
              </button>
            </div>
            {inviteMenuOpen && (
              <div className="mt-3 flex flex-wrap gap-2 rounded-xl border border-white/[0.08] bg-black/30 p-3">
                <a href={registrationUrl ? whatsappUrl : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!registrationUrl} className={`rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-500 ${registrationUrl ? "" : "pointer-events-none opacity-50"}`}>Per WhatsApp</a>
                <a href={registrationUrl ? emailUrl : undefined} aria-disabled={!registrationUrl} className={`rounded-lg border border-white/[0.12] px-3 py-2 text-sm font-semibold text-neutral-200 hover:bg-white/[0.06] ${registrationUrl ? "" : "pointer-events-none opacity-50"}`}>Per E-Mail</a>
                <button type="button" onClick={() => void shareRegistrationLink()} disabled={sharingInvite || !registrationUrl} className="rounded-lg border border-white/[0.12] px-3 py-2 text-sm font-semibold text-neutral-200 hover:bg-white/[0.06] disabled:opacity-50">{sharingInvite ? "Wird geteilt …" : "Weitere Optionen / Link kopieren"}</button>
              </div>
            )}
            {inviteMessage && <p role="status" className="mt-3 text-sm text-emerald-300">{inviteMessage}</p>}
          </div>
          <div className="justify-self-center rounded-2xl bg-white p-3 shadow-lg sm:justify-self-end">
            {registrationUrl
              ? <QRCodeSVG value={registrationUrl} size={168} level="M" title="QR-Code deines CHESSCAGE-Freundeslinks" />
              : <div className="flex h-[168px] w-[168px] items-center justify-center text-sm text-neutral-500">QR-Code wird geladen …</div>}
          </div>
        </div>
      </section>

      {scannerOpen && registrationUrl && <FriendQrScanner origin={origin} onValidInvite={handleScannedInvite} onClose={() => setScannerOpen(false)} />}
      {error && <p role="status" className="rounded-xl border border-amber-200/15 bg-[#090b0e]/95 p-3 text-sm text-amber-100/80">{error}</p>}

      {loading ? (
        <p role="status" className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-5 text-sm text-neutral-400">Freunde werden geladen …</p>
      ) : !userId ? (
        <section className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-5">
          <h2 className="text-lg font-semibold text-white">Melde dich an, um Freunde zu finden</h2>
          <p className="mt-2 text-sm text-neutral-400">Dein Freundeslink und QR-Code können auch ohne Anmeldung geteilt werden.</p>
          <Link href="/login" className="mt-4 inline-flex rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-500">Zum Login</Link>
        </section>
      ) : (
        <>
          <form onSubmit={searchProfiles} className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 sm:p-5">
            <h2 className="text-lg font-bold tracking-tight text-white">Spieler finden</h2>
            <label htmlFor="player-search" className="sr-only">Nach Spielernamen suchen</label>
            <div className="mt-3 flex gap-2">
              <input id="player-search" value={search} onChange={(event) => setSearch(event.target.value)} maxLength={20} placeholder="Benutzername eingeben" className="min-w-0 flex-1 rounded-xl border border-white/[0.12] bg-black/40 px-4 py-3 text-sm text-white outline-none placeholder:text-neutral-500 focus:border-[#d4af37]/60" />
              <button type="submit" disabled={searching} aria-label="Spieler suchen" className="rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-green-500 disabled:opacity-50">{searching ? "Sucht …" : "Suchen"}</button>
            </div>
            {results.length > 0 && <ul className="mt-3 divide-y divide-white/[0.07]">{results.map((person) => <li key={person.id} className="flex items-center gap-3 py-3">
              <Link href={`/profile/${encodeURIComponent(person.username)}`} className="group flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 transition hover:bg-white/[0.06]">
                <Avatar person={person} userId={person.id} size="h-11 w-11 shrink-0 rounded-full border border-[#d4af37]/15" />
                <span className="min-w-0 truncate text-sm font-semibold text-neutral-100 group-hover:text-white">{person.username}</span>
              </Link>
              <button type="button" onClick={() => void requestFriend(person.username)} className="shrink-0 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-500">Hinzufügen</button>
              <button type="button" onClick={() => void blockUser(person)} className="shrink-0 rounded-lg border border-rose-900/70 px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/40">Blockieren</button>
            </li>)}</ul>}
            {!searching && !error && search.trim().length >= 3 && results.length === 0 && <p className="mt-3 text-sm text-neutral-500">Keine Spieler gefunden.</p>}
          </form>

          <section aria-labelledby="friends-heading" className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 shadow-[0_8px_24px_rgba(0,0,0,0.35)] sm:p-5">
            <h2 id="friends-heading" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white"><FriendsNavIcon compact />Freunde</h2>
            {friends.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-[#d4af37]/20 bg-white/[0.02] p-4">
                <p className="text-sm text-neutral-300">Noch keine Freunde in deiner Liste.</p>
                <p className="mt-1 text-xs text-neutral-500">Suche oben nach einem Spielernamen, um eine Anfrage zu senden.</p>
              </div>
            ) : (
              <ul className="mt-3 divide-y divide-white/[0.07]">
                {friends.map((friend) => {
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
                        <ProfileAvatarImage userId={friend.id} avatarUrl={friend.avatar_url ?? null} alt="" className="h-11 w-11 shrink-0 rounded-full border border-[#d4af37]/15 bg-neutral-900 object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-neutral-100 transition-colors group-hover:text-white">{friend.username}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#fffef9]">
                            {profileDetails.map((detail) => <span key={detail.key} aria-label={"label" in detail ? detail.label : undefined} title={"label" in detail ? detail.label : undefined}>{detail.value}</span>)}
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

          <section className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 sm:p-5">
            <h2 className="font-semibold text-white">Freundschaftsanfragen</h2>
            {requests.length === 0 ? <p className="mt-3 text-sm text-neutral-500">Keine offenen Anfragen.</p> : <ul className="mt-3 divide-y divide-white/[0.07]">{requests.map((request) => <li key={request.request_id} className="flex min-w-0 flex-wrap items-center gap-2 py-3">
              <Link href={`/profile/${encodeURIComponent(request.username)}`} className="flex min-w-0 flex-1 items-center gap-2"><Avatar person={request} userId={request.user_id} size="h-9 w-9" /><span className="truncate text-sm text-neutral-200">{request.username}</span></Link>
              {request.direction === "incoming" ? <><button type="button" onClick={() => void respondToRequest(request, true)} className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-500">Annehmen</button><button type="button" onClick={() => void respondToRequest(request, false)} className="rounded-lg border border-white/[0.12] px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.06]">Ablehnen</button></> : <span className="text-xs text-neutral-500">Ausstehend</span>}
            </li>)}</ul>}
          </section>

          <details className="rounded-2xl border border-[#d4af37]/15 bg-[#090b0e]/95 p-4 sm:p-5">
            <summary className="cursor-pointer font-semibold text-white">Weitere Freundesfunktionen</summary>
            <div className="mt-4 space-y-5">
              <div>
                <h3 className="font-medium text-neutral-200">Freunde verwalten</h3>
                {friends.length === 0 ? <p className="mt-2 text-sm text-neutral-500">Noch keine Freunde.</p> : <ul className="mt-2 space-y-2">{friends.map((friend) => <li key={friend.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] p-3"><Link href={`/profile/${encodeURIComponent(friend.username)}`} className="truncate text-sm text-neutral-200 hover:text-white">{friend.username}</Link><div className="flex shrink-0 gap-3"><button type="button" onClick={() => void removeFriend(friend)} className="text-xs text-neutral-400 hover:text-rose-300">Entfernen</button><button type="button" onClick={() => void blockUser(friend)} className="text-xs text-rose-300 hover:text-rose-200">Blockieren</button></div></li>)}</ul>}
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-medium text-neutral-200">Herausforderungen</h3>
                  <SelectMenu compact aria-label="Bedenkzeit für Herausforderungen" value={challengeControlId} options={ONLINE_TIME_CONTROLS.map((control) => ({ value: control.id, label: control.label }))} onChange={setChallengeControlId} />
                </div>
                {friends.length === 0 ? <p className="mt-2 text-sm text-neutral-500">Füge zuerst Freunde hinzu.</p> : <ul className="mt-2 space-y-2">{friends.map((friend) => <li key={friend.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] p-3"><span className="truncate text-sm text-neutral-200">{friend.username}</span><button type="button" onClick={() => void challengeFriend(friend)} className="shrink-0 rounded-lg border border-[#d4af37]/30 px-3 py-2 text-xs font-semibold text-[#e7c95c] hover:bg-white/[0.05]">Herausfordern</button></li>)}</ul>}
                <div className="mt-4 flex items-center justify-between gap-3"><h4 className="text-sm font-medium text-neutral-300">Offene Partien</h4><button type="button" onClick={() => void loadChallenges()} className="text-xs text-neutral-400 underline hover:text-white">Aktualisieren</button></div>
                {challenges.length === 0 ? <p className="mt-2 text-sm text-neutral-500">Keine offenen Herausforderungen.</p> : <ul className="mt-2 space-y-2">{challenges.map((challenge) => {
                  const incoming = challenge.challenged_id === userId;
                  const otherName = incoming ? challenge.challenger_username : challenge.challenged_username;
                  return <li key={challenge.challenge_id} className="rounded-xl bg-white/[0.04] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm text-neutral-200">{incoming ? "Von " : "An "}{otherName} · {Math.floor(challenge.initial_seconds / 60)}+{challenge.increment_seconds}</span><span className="text-xs text-neutral-500">{challenge.status === "accepted" ? "Angenommen" : "Ausstehend"}</span></div>
                    {challenge.status === "pending" && incoming && <div className="mt-2 flex flex-wrap gap-2"><button type="button" onClick={() => void respondToChallenge(challenge, true)} className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-500">Annehmen & spielen</button><button type="button" onClick={() => void respondToChallenge(challenge, false)} className="rounded-lg border border-white/[0.12] px-3 py-2 text-xs text-neutral-300 hover:bg-white/[0.06]">Ablehnen</button></div>}
                    {challenge.status === "accepted" && <button type="button" onClick={() => openChallenge(challenge)} className="mt-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-500">Partie öffnen</button>}
                  </li>;
                })}</ul>}
              </div>
              <div>
                <h3 className="font-medium text-neutral-200">Blockierte Nutzer</h3>
                {blockedUsers.length === 0 ? <p className="mt-2 text-sm text-neutral-500">Keine Nutzer blockiert.</p> : <ul className="mt-2 space-y-2">{blockedUsers.map((person) => <li key={person.user_id} className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] p-3"><span className="truncate text-sm text-neutral-200">{person.username}</span><button type="button" onClick={() => void unblockUser(person)} className="shrink-0 text-xs text-[#e7c95c] underline">Entblocken</button></li>)}</ul>}
              </div>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
