import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getSafeNextPath } from "../lib/auth-next-path.ts";

const login = await readFile(new URL("../app/login/page.tsx", import.meta.url), "utf8");
const registration = await readFile(new URL("../app/auth/register/page.tsx", import.meta.url), "utf8");
const authMethods = await readFile(new URL("../components/auth-method-buttons.tsx", import.meta.url), "utf8");
const authBackdrop = await readFile(new URL("../components/auth-brand-backdrop.tsx", import.meta.url), "utf8");
const callback = await readFile(new URL("../app/auth/callback/route.ts", import.meta.url), "utf8");
const splash = await readFile(new URL("../components/app-launch-splash.tsx", import.meta.url), "utf8");
const profileSetup = await readFile(new URL("../app/profile/setup/page.tsx", import.meta.url), "utf8");
const bfcacheGuard = await readFile(new URL("../components/back-forward-cache-guard.tsx", import.meta.url), "utf8");
const signOutConfirmation = await readFile(new URL("../components/sign-out-confirmation.tsx", import.meta.url), "utf8");
const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

for (const page of [login, registration]) {
  assert.match(page, /AuthBrandBackdrop/);
  assert.match(page, /AuthMethodButtons/);
  assert.match(page, /auth-page/);
  assert.match(page, /Account erstellen|Einloggen/);
}
assert.match(authMethods, /provider:\s*"google",\s*options:\s*\{\s*redirectTo:/);
  assert.match(authMethods, /provider: "google"/);
  assert.match(authMethods, /continueWithGoogle/);
  assert.match(authMethods, /disabled=\{googlePending\}/);
  assert.doesNotMatch(authMethods, /NEXT_PUBLIC_AUTH_GOOGLE_ENABLED|Google-Anmeldung ist noch nicht im Supabase-Projekt aktiviert/);
  assert.doesNotMatch(authMethods, /apple|Apple/);
assert.match(login, /Benutzername/);
  assert.match(login, /Benutzername oder E-Mail-Adresse/);
  assert.doesNotMatch(login, /Bitte gib deinen CHESSCAGE-Benutzernamen ein oder wähle die E-Mail-Anmeldung/);
assert.doesNotMatch(login, /Melde dich mit deinem CHESSCAGE-Benutzernamen oder deiner E-Mail-Adresse an|Weitere Anmeldemöglichkeiten/);
assert.match(login, /scrollIntoView\(\{ behavior: "smooth", block: "center" \}\)/);
assert.doesNotMatch(registration, /Wähle zuerst deinen CHESSCAGE-Benutzernamen|Andere Anmeldemöglichkeiten/);
for (const page of [login, registration]) {
  assert.match(page, /max-w-sm/);
  assert.match(page, /bg-\[#090b0e\]\/80/);
}
assert.match(authMethods, /Mit E-Mail fortfahren/);
assert.match(registration, /register-email/);
assert.match(registration, /register-password/);
assert.match(registration, /emailRedirectTo: emailRedirectTo\.toString\(\)/);
assert.doesNotMatch(registration, /register-username|username: normalizedUsername/);
assert.match(profileSetup, /Wähle einen Benutzernamen/);
assert.match(profileSetup, /Spielstärke/);
assert.match(profileSetup, /user\.user_metadata\?\.username/);
assert.match(callback, /exchangeCodeForSession\(code\)/);
assert.match(callback, /\/profile\/setup\?next=/);
assert.match(callback, /searchParams\.has\("error"\)/);
assert.equal(getSafeNextPath("/freunde?from=invite#requests"), "/freunde?from=invite#requests");
assert.equal(getSafeNextPath("//other.example"), "/");
assert.equal(getSafeNextPath("/\\other.example"), "/");
assert.equal(getSafeNextPath("https://other.example"), "/");
assert.equal(getSafeNextPath(null), "/");
assert.match(splash, /chess-logo-512\.png/);
assert.match(splash, /prefers-reduced-motion/);
assert.match(splash, /reducedMotion \? 120 : 1650/);
assert.match(styles, /app-launch-logo-pop/);
assert.match(styles, /app-launch-king-wobble/);
assert.match(styles, /app-launch-logo-pop 1\.05s/);
assert.match(styles, /app-launch-king-wobble 1\.2s 700ms/);
assert.match(styles, /app-launch-splash-fade 320ms 1650ms/);
assert.match(styles, /prefers-reduced-motion: reduce/);
assert.match(authBackdrop, /auth-brand-glow/);
assert.doesNotMatch(authBackdrop, /chess-logo-512|auth-brand-image/);
assert.match(styles, /auth-brand-glow/);
assert.doesNotMatch(styles, /auth-brand-image/);
assert.match(styles, /\.auth-brand-backdrop \{[\s\S]*?z-index: 0;[\s\S]*?pointer-events: none;/);
assert.match(styles, /\.app-content:has\(\.auth-page\)/);
assert.match(bfcacheGuard, /event\.persisted/);
assert.match(bfcacheGuard, /window\.location\.reload\(\)/);
assert.match(signOutConfirmation, /Bist du dir sicher\?/);
assert.match(signOutConfirmation, /Bleiben/);
assert.match(signOutConfirmation, /bg-blue-600/);
assert.match(signOutConfirmation, /bg-red-600/);
assert.doesNotMatch(signOutConfirmation, /Deine Sitzung auf diesem Gerät beenden/);

console.log("Auth providers, callback routing, branded background, and launch animation checks passed.");
