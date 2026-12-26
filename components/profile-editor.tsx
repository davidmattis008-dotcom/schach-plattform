"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ProfileAvatarImage } from "@/components/profile-avatar-placeholder";
import { createClient } from "@/lib/supabase/client";
import { getCountryFlag, getCountryName, PROFILE_COUNTRIES } from "@/lib/profile-countries";
import { getOnlineRatingModeLabel, ONLINE_RATING_MODES, type OnlinePlayerRating } from "@/app/online/protocol";

export type SocialProfile = {
  id: string;
  username: string;
  bio: string;
  avatar_url: string | null;
  first_name: string;
  last_name: string;
  country_code: string | null;
  dwz: number | null;
  fide_elo: number | null;
};

type ProfileEditorProps = {
  profile: SocialProfile;
  editable: boolean;
  onlineRatings: OnlinePlayerRating[];
  onlineRatingError: string;
  onProfileSaved: (profile: SocialProfile) => void;
};

type ProfileField = "avatar_url" | "bio" | "username" | "first_name" | "last_name" | "country_code" | "dwz" | "fide_elo";

const fields: { key: ProfileField; label: string }[] = [
  { key: "avatar_url", label: "Profilbild" },
  { key: "bio", label: "Bio" },
  { key: "username", label: "Benutzername" },
  { key: "first_name", label: "Vorname" },
  { key: "last_name", label: "Nachname" },
  { key: "country_code", label: "Land" },
  { key: "dwz", label: "DWZ" },
  { key: "fide_elo", label: "FIDE-Elo" },
];

function backendErrorText(error: unknown) {
  if (!error || typeof error !== "object") return "";
  const code = "code" in error && typeof error.code === "string" ? error.code : "";
  const message = "message" in error && typeof error.message === "string" ? error.message : "";
  return `${code} ${message}`;
}

function initialFieldValue(profile: SocialProfile, field: ProfileField) {
  if (field === "dwz" || field === "fide_elo") return profile[field]?.toString() ?? "";
  if (field === "country_code") return profile.country_code ?? "";
  if (field === "avatar_url") return "";
  return profile[field];
}

function fieldSummary(profile: SocialProfile, field: ProfileField) {
  switch (field) {
    case "avatar_url":
      return profile.avatar_url ? "Profilbild ausgewählt" : "Profilbild hinzufügen";
    case "bio":
      return profile.bio || "Nicht angegeben";
    case "username":
      return profile.username || "Nicht angegeben";
    case "first_name":
      return profile.first_name || "Nicht angegeben";
    case "last_name":
      return profile.last_name || "Nicht angegeben";
    case "country_code":
      return profile.country_code
        ? `${getCountryFlag(profile.country_code)} ${getCountryName(profile.country_code)}`
        : "Nicht angegeben";
    case "dwz":
      return profile.dwz?.toString() ?? "Nicht angegeben";
    case "fide_elo":
      return profile.fide_elo?.toString() ?? "Nicht angegeben";
  }
}

export function ProfileEditor({ profile, editable, onlineRatings, onlineRatingError, onProfileSaved }: ProfileEditorProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeField, setActiveField] = useState<ProfileField | null>(null);
  const [draft, setDraft] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [countrySearch, setCountrySearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeField && !dialog.open) dialog.showModal();
    if (!activeField && dialog.open) dialog.close();
  }, [activeField]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function openField(field: ProfileField) {
    setDraft(initialFieldValue(profile, field));
    setSelectedFile(null);
    setPreviewUrl(null);
    setCountrySearch("");
    setMessage("");
    setActiveField(field);
  }

  function closeField() {
    if (saving) return;
    setActiveField(null);
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeField || saving) return;

    const updatedProfile = { ...profile };
    if (activeField === "username") {
      const username = draft.trim();
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
        setMessage("Der Benutzername muss 3 bis 20 Zeichen haben und darf nur Buchstaben, Zahlen und Unterstriche enthalten.");
        return;
      }
      updatedProfile.username = username;
    } else if (activeField === "bio") {
      if (draft.trim().length > 500) {
        setMessage("Die Bio darf höchstens 500 Zeichen haben.");
        return;
      }
      updatedProfile.bio = draft.trim();
    } else if (activeField === "first_name") {
      if (draft.trim().length > 50) {
        setMessage("Der Vorname darf höchstens 50 Zeichen haben.");
        return;
      }
      updatedProfile.first_name = draft.trim();
    } else if (activeField === "last_name") {
      if (draft.trim().length > 50) {
        setMessage("Der Nachname darf höchstens 50 Zeichen haben.");
        return;
      }
      updatedProfile.last_name = draft.trim();
    } else if (activeField === "country_code") {
      updatedProfile.country_code = draft || null;
    } else if (activeField === "dwz" || activeField === "fide_elo") {
      const rating = draft.trim() ? Number(draft) : null;
      if (rating !== null && (!Number.isInteger(rating) || rating < 0 || rating > 4000)) {
        setMessage("Der Wert muss eine ganze Zahl zwischen 0 und 4000 sein.");
        return;
      }
      updatedProfile[activeField] = rating;
    }

    setSaving(true);
    setMessage("");
    try {
      const supabase = createClient();
      let avatarUrl = profile.avatar_url;
      if (activeField === "avatar_url" && selectedFile) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
          setMessage("Bitte wähle ein JPG-, PNG- oder WebP-Bild aus.");
          return;
        }
        if (selectedFile.size > 2 * 1024 * 1024) {
          setMessage("Das Bild darf höchstens 2 MB groß sein.");
          return;
        }
        const extension = selectedFile.type === "image/png" ? "png" : selectedFile.type === "image/webp" ? "webp" : "jpg";
        const path = `${profile.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("profile-avatars").upload(path, selectedFile, {
          cacheControl: "3600",
          contentType: selectedFile.type,
          upsert: false,
        });
        if (uploadError) throw uploadError;
        avatarUrl = supabase.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;
      }
      updatedProfile.avatar_url = avatarUrl;

      const { error: saveError } = await supabase.rpc("update_my_social_profile", {
        p_username: updatedProfile.username,
        p_bio: updatedProfile.bio,
        p_avatar_url: updatedProfile.avatar_url,
        p_first_name: updatedProfile.first_name,
        p_last_name: updatedProfile.last_name,
        p_country_code: updatedProfile.country_code,
        p_dwz: updatedProfile.dwz,
        p_fide_elo: updatedProfile.fide_elo,
      });
      if (saveError) throw saveError;

      onProfileSaved(updatedProfile);
      setMessage("");
      setActiveField(null);
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (saveError) {
      const errorMessage = backendErrorText(saveError);
      if (/bereits vergeben|Benutzername/i.test(errorMessage)) {
        setMessage(errorMessage.includes("bereits vergeben") ? errorMessage : "Bitte prüfe deinen Benutzernamen.");
      } else if (/Bucket not found|profile-avatars/i.test(errorMessage)) {
        setMessage("Der Bildspeicher ist noch nicht eingerichtet. Bitte wende die Supabase-Migrationen an.");
      } else if (/PGRST202|PGRST204|42501|row-level security|permission denied/i.test(errorMessage)) {
        setMessage("Die Profilfunktionen sind in der Datenbank noch nicht eingerichtet. Bitte wende die aktuellen Supabase-Migrationen an.");
      } else {
        setMessage("Profil konnte nicht gespeichert werden. Bitte prüfe deine Eingabe und versuche es erneut.");
      }
    } finally {
      setSaving(false);
    }
  }

  function renderFieldControl() {
    if (!activeField) return null;
    const inputClass = "w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition focus:border-amber-300/60";

    if (activeField === "avatar_url") {
      return (
        <div className="flex flex-col items-center gap-4">
          <ProfileAvatarImage
            userId={profile.id}
            avatarUrl={profile.avatar_url}
            previewSrc={previewUrl}
            alt="Vorschau des Profilbilds"
            className="h-24 w-24 rounded-full border border-white/10 bg-black/40 object-cover"
          />
          <label htmlFor="profile-avatar" className="cursor-pointer rounded-lg border border-white/10 px-4 py-2 text-sm font-semibold text-neutral-100 transition hover:border-amber-300/40 hover:bg-white/[0.04]">Bild auswählen</label>
          <input
            ref={fileInputRef}
            id="profile-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              if (file && file.size > 2 * 1024 * 1024) {
                setMessage("Das Bild darf höchstens 2 MB groß sein.");
                setSelectedFile(null);
                setPreviewUrl(null);
                event.target.value = "";
                return;
              }
              setMessage("");
              setSelectedFile(file);
              setPreviewUrl(file ? URL.createObjectURL(file) : null);
            }}
          />
          <p className="text-xs text-neutral-500">JPG, PNG oder WebP · maximal 2 MB</p>
        </div>
      );
    }

    if (activeField === "country_code") {
      const matches = PROFILE_COUNTRIES.filter((country) => country.name.toLocaleLowerCase("de").includes(countrySearch.trim().toLocaleLowerCase("de")));
      return (
        <div>
          <label htmlFor="profile-country-search" className="sr-only">Land suchen</label>
          <input
            id="profile-country-search"
            type="search"
            value={countrySearch}
            onChange={(event) => setCountrySearch(event.target.value)}
            placeholder="Land suchen"
            autoComplete="off"
            className={inputClass}
          />
          <div className="mt-3 max-h-64 overflow-y-auto rounded-lg border border-white/10">
            <button type="button" onClick={() => setDraft("")} className="w-full px-4 py-3 text-left text-sm text-neutral-400 transition hover:bg-white/[0.05]">Kein Land</button>
            {matches.map((country) => (
              <button
                key={country.code}
                type="button"
                onClick={() => setDraft(country.code)}
                aria-pressed={draft === country.code}
                className={`flex w-full items-center gap-3 border-t border-white/[0.06] px-4 py-3 text-left text-sm transition hover:bg-white/[0.05] ${draft === country.code ? "bg-amber-300/10 text-amber-100" : "text-neutral-200"}`}
              >
                <span aria-hidden="true" className="text-lg">{getCountryFlag(country.code)}</span>
                <span>{country.name}</span>
              </button>
            ))}
            {matches.length === 0 && <p className="border-t border-white/[0.06] px-4 py-3 text-sm text-neutral-500">Kein Land gefunden.</p>}
          </div>
          {draft && <p className="mt-3 text-sm text-neutral-400">Ausgewählt: {getCountryFlag(draft)} {getCountryName(draft)}</p>}
        </div>
      );
    }

    if (activeField === "bio") {
      return (
        <div>
          <textarea
            id="profile-bio"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={500}
            rows={5}
            autoFocus
            placeholder="Erzähl kurz etwas über dich."
            className={`${inputClass} resize-y`}
          />
          <p className="mt-1 text-right text-xs text-neutral-500">{draft.length}/500</p>
        </div>
      );
    }

    const label = fields.find((field) => field.key === activeField)?.label ?? "";
    const isRating = activeField === "dwz" || activeField === "fide_elo";
    const id = `profile-${activeField}`;
    return (
      <div>
        <label htmlFor={id} className="mb-2 block text-sm font-medium text-neutral-300">{label}</label>
        <input
          id={id}
          type="text"
          inputMode={isRating ? "numeric" : undefined}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={isRating ? 4 : activeField === "username" ? 20 : 50}
          minLength={activeField === "username" ? 3 : undefined}
          pattern={isRating ? "[0-9]*" : activeField === "username" ? "[a-zA-Z0-9_]{3,20}" : undefined}
          required={activeField === "username"}
          autoComplete={activeField === "username" ? "nickname" : activeField === "first_name" ? "given-name" : activeField === "last_name" ? "family-name" : "off"}
          autoFocus
          placeholder={isRating ? "z. B. 1500" : ""}
          className={inputClass}
        />
        {activeField === "username" && <p className="mt-2 text-xs text-neutral-500">3–20 Zeichen, Buchstaben, Zahlen und Unterstriche.</p>}
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]" aria-label="Profilangaben">
        {fields.map(({ key, label }, index) => {
          const row = (
            <>
              {key === "avatar_url" && (
                <ProfileAvatarImage
                  userId={profile.id}
                  avatarUrl={profile.avatar_url}
                  alt={`Profilbild von ${profile.username}`}
                  className="h-11 w-11 shrink-0 rounded-full border border-white/10 object-cover"
                />
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-neutral-100">{label}</span>
                <span className="mt-1 block line-clamp-2 break-words text-sm text-neutral-400">
                  {fieldSummary(profile, key)}
                </span>
              </span>
              {editable && <span aria-hidden="true" className="text-xl text-neutral-500 transition group-hover:translate-x-1 group-hover:text-amber-200">›</span>}
            </>
          );

          return (
            <li key={key} className="dashboard-enter" style={{ animationDelay: `${index * 35}ms` }}>
              {editable
                ? <button type="button" onClick={() => openField(key)} className="group flex w-full items-center gap-4 px-3 py-4 text-left transition-colors hover:bg-white/[0.035] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300/70">{row}</button>
                : <div className="flex items-center gap-4 px-3 py-4">{row}</div>}
            </li>
          );
        })}
        <li className="dashboard-enter" style={{ animationDelay: `${fields.length * 35}ms` }}>
          <div className="flex items-center gap-4 px-3 py-4">
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium text-neutral-100">Online-Elo</span>
              <span className="mt-1 block break-words text-sm text-neutral-400">
                {onlineRatingError || (onlineRatings.length === 0
                  ? "Noch nicht eingestuft"
                  : ONLINE_RATING_MODES.map((mode) => {
                    const rating = onlineRatings.find((item) => item.game_mode === mode)?.rating;
                    return `${getOnlineRatingModeLabel(mode)} ${rating ?? "—"}`;
                  }).join(" · "))}
              </span>
            </span>
          </div>
        </li>
      </ul>
      {message && !activeField && <p role="status" className="mt-3 text-sm text-neutral-300">{message}</p>}

      {editable && (
        <dialog
          ref={dialogRef}
          onCancel={(event) => { event.preventDefault(); closeField(); }}
          onClose={() => setActiveField(null)}
          onClick={(event) => { if (event.target === event.currentTarget) closeField(); }}
          className="dashboard-enter m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#101317] p-0 text-white shadow-2xl shadow-black/50 backdrop:bg-black/75"
          aria-labelledby="profile-field-heading"
        >
          {activeField && (
            <form onSubmit={save} className="p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2 id="profile-field-heading" className="text-xl font-semibold">{fields.find((field) => field.key === activeField)?.label}</h2>
                <button type="button" onClick={closeField} disabled={saving} aria-label="Menü schließen" className="rounded-lg px-2 py-1 text-xl leading-none text-neutral-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50">×</button>
              </div>
              {renderFieldControl()}
              {message && <p role="alert" className="mt-4 text-sm text-amber-100">{message}</p>}
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={closeField} disabled={saving} className="rounded-lg border border-white/10 px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:bg-white/[0.04] disabled:opacity-50">Abbrechen</button>
                <button type="submit" disabled={saving} className="rounded-lg bg-amber-300 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-200 disabled:opacity-50">{saving ? "Wird gespeichert …" : "Speichern"}</button>
              </div>
            </form>
          )}
        </dialog>
      )}
    </>
  );
}
