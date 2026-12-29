"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ProfileEditor, type SocialProfile } from "@/components/profile-editor";
import { createClient } from "@/lib/supabase/client";
type RelationshipStatus = "checking" | "none" | "friend" | "incoming" | "outgoing" | "unavailable";

function isMissingSocialRpc(error: { code?: string; message?: string }) {
  return error.code === "PGRST202" || /could not find the function/i.test(error.message ?? "");
}

async function getRelationshipStatus(
  supabase: ReturnType<typeof createClient>,
  profileId: string,
): Promise<Exclude<RelationshipStatus, "checking" | "unavailable">> {
  const [{ data: friends, error: friendsError }, { data: requests, error: requestsError }] = await Promise.all([
    supabase.rpc("get_my_friends"),
    supabase.rpc("get_my_friend_requests"),
  ]);
  if (friendsError) throw friendsError;
  if (requestsError) throw requestsError;
  const friendRows = (friends ?? []) as { id: string }[];
  const requestRows = (requests ?? []) as { user_id: string; direction: string }[];
  if (friendRows.some((friend) => friend.id === profileId)) return "friend";

  const request = requestRows.find((item) => item.user_id === profileId);
  if (request?.direction === "incoming") return "incoming";
  if (request?.direction === "outgoing") return "outgoing";
  return "none";
}

export function PlayerProfileView({ requestedUsername }: { requestedUsername?: string }) {
  const [profile, setProfile] = useState<SocialProfile | null>(null);
  const [viewerId, setViewerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [friendMessage, setFriendMessage] = useState("");
  const [addingFriend, setAddingFriend] = useState(false);
  const [removingFriend, setRemovingFriend] = useState(false);
  const [relationshipStatus, setRelationshipStatus] = useState<RelationshipStatus>("checking");
  const handleOwnProfileSaved = useCallback((savedProfile: SocialProfile) => {
    setProfile(savedProfile);
    setMessage("");
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setMessage("");
      setRelationshipStatus("checking");
      setFriendMessage("");
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (active) setViewerId(user?.id ?? null);
        let name = requestedUsername?.trim() ?? "";

        if (!name) {
          if (!user) {
            if (active) setMessage("Melde dich an, um dein Spielerprofil zu sehen.");
            return;
          }
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("username")
            .eq("id", user.id)
            .maybeSingle();
          if (error || !profile?.username) {
            if (active) setMessage("Richte zuerst deinen Benutzernamen ein.");
            return;
          }
          name = profile.username;
        }

        const { data: profileData, error: profileError } = await supabase.rpc("get_public_profile", { p_username: name });
        const publicProfile = Array.isArray(profileData) ? profileData[0] as SocialProfile | undefined : null;
        if (profileError || !publicProfile) {
          if (active) setMessage(profileError && isMissingSocialRpc(profileError)
            ? "Die Profildatenbank ist noch nicht eingerichtet. Bitte wende die Supabase-Migrationen an."
            : "Dieses Spielerprofil wurde nicht gefunden.");
          return;
        }
        let currentRelationship: RelationshipStatus = "none";
        if (user && user.id !== publicProfile.id) {
          try {
            currentRelationship = await getRelationshipStatus(supabase, publicProfile.id);
          } catch {
            currentRelationship = "unavailable";
          }
        }
        if (active) {
          setProfile(publicProfile);
          setRelationshipStatus(currentRelationship);
        }
      } catch {
        if (active) setMessage("Das Spielerprofil konnte gerade nicht geladen werden.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [requestedUsername]);

  async function addFriend() {
    if (!profile || addingFriend || relationshipStatus !== "none") return;
    setAddingFriend(true);
    setFriendMessage("");
    try {
      const { error } = await createClient().rpc("request_friend", { p_username: profile.username });
      if (error) {
        if (error.message.includes("bereits eine Anfrage")) {
          try {
            setRelationshipStatus(await getRelationshipStatus(createClient(), profile.id));
          } catch {
            setRelationshipStatus("unavailable");
          }
          setFriendMessage("Der Freundschaftsstatus wurde aktualisiert.");
        } else {
          setFriendMessage("Die Anfrage konnte nicht gesendet werden.");
        }
      } else {
        setRelationshipStatus("outgoing");
        setFriendMessage("Freundschaftsanfrage gesendet.");
      }
    } catch {
      setFriendMessage("Die Anfrage konnte nicht gesendet werden. Bitte versuche es erneut.");
    } finally {
      setAddingFriend(false);
    }
  }

  async function removeFriend() {
    if (!profile || relationshipStatus !== "friend" || removingFriend) return;
    setRemovingFriend(true);
    setFriendMessage("");
    try {
      const { error } = await createClient().rpc("remove_friend", { p_other_user_id: profile.id });
      if (error) throw error;
      setRelationshipStatus("none");
      setFriendMessage("Freundschaft entfernt.");
    } catch (removeError) {
      console.error("Freundschaft konnte nicht entfernt werden:", removeError);
      setFriendMessage("Freund konnte nicht entfernt werden. Bitte versuche es erneut.");
    } finally {
      setRemovingFriend(false);
    }
  }

  return (
    <main className="min-h-screen bg-transparent px-4 py-8 text-[#38291b] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Profil</h1>
          {profile && !loading && viewerId && viewerId !== profile.id && relationshipStatus === "friend" && (
            <button type="button" onClick={() => void removeFriend()} disabled={removingFriend} className="text-xs text-[#76521f] transition-colors hover:text-[#38291b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#76521f] disabled:opacity-50">
              {removingFriend ? "Wird entfernt …" : "Freund entfernen"}
            </button>
          )}
        </header>

        {loading && <p role="status" className="mt-7 text-sm text-[#59452f]">Profil wird geladen …</p>}
        {profile && !loading && (
          <section className="mt-7">
            <ProfileEditor profile={profile} editable={viewerId === profile.id && !requestedUsername} onProfileSaved={handleOwnProfileSaved} />
            {viewerId && viewerId !== profile.id && (
              <>
                {relationshipStatus !== "friend" && <div className="mt-6 flex flex-wrap items-center gap-3">
                  {relationshipStatus === "checking" && <span role="status" className="text-sm text-[#59452f]">Freundschaftsstatus wird geprüft …</span>}
                  {relationshipStatus === "none" && <button type="button" onClick={() => void addFriend()} disabled={addingFriend} className="rounded-lg border border-white/15 bg-neutral-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50">{addingFriend ? "Wird gesendet …" : "Als Freund hinzufügen"}</button>}
                  {relationshipStatus === "outgoing" && <span className="rounded-lg border border-[#76521f]/40 px-4 py-2 text-sm text-[#59452f]">Anfrage ausstehend</span>}
                  {relationshipStatus === "incoming" && <span className="rounded-lg border border-[#76521f]/40 px-4 py-2 text-sm text-[#59452f]">Freundschaftsanfrage erhalten</span>}
                  {relationshipStatus === "unavailable" && <span role="status" className="text-sm text-[#59452f]">Freundschaftsstatus konnte nicht geladen werden.</span>}
                </div>}
                {friendMessage && <p role="status" className="mt-3 text-sm text-[#59452f]">{friendMessage}</p>}
              </>
            )}
          </section>
        )}

        {message && !loading && !profile && (
          <div className="mt-7">
            <p className="text-sm text-[#59452f]">{message}</p>
            {message.includes("Benutzernamen") && <Link href="/profile/setup" className="mt-3 inline-flex rounded-lg border border-white/15 bg-neutral-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-neutral-700">Profil einrichten</Link>}
          </div>
        )}
      </div>
    </main>
  );
}
