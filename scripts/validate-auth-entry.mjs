import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getSafeNextPath } from "../lib/auth-next-path.ts";

const login = await readFile(new URL("../app/login/page.tsx", import.meta.url), "utf8");
const registration = await readFile(new URL("../app/auth/register/page.tsx", import.meta.url), "utf8");
const authMethods = await readFile(new URL("../components/auth-method-buttons.tsx", import.meta.url), "utf8");
const callback = await readFile(new URL("../app/auth/callback/route.ts", import.meta.url), "utf8");
const splash = await readFile(new URL("../components/app-launch-splash.tsx", import.meta.url), "utf8");
const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

for (const page of [login, registration]) {
  assert.match(page, /AuthBrandBackdrop/);
  assert.match(page, /AuthMethodButtons/);
  assert.match(page, /E-Mail/);
  assert.match(page, /Account erstellen|Einloggen/);
}
assert.match(authMethods, /provider,\s*options:\s*\{\s*redirectTo:/);
assert.match(authMethods, /continueWith\("apple"\)/);
assert.match(authMethods, /continueWith\("google"\)/);
assert.match(authMethods, /Mit E-Mail fortfahren/);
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
assert.match(styles, /app-launch-logo-pop/);
assert.match(styles, /app-launch-king-wobble/);
assert.match(styles, /prefers-reduced-motion: reduce/);
assert.match(styles, /auth-brand-image/);

console.log("Auth providers, callback routing, branded background, and launch animation checks passed.");
