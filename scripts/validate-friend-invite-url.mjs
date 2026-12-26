import assert from "node:assert/strict";
import { getFriendInvitePath } from "../lib/friend-invite-url.ts";

const origin = "https://chesscage.example";

assert.equal(getFriendInvitePath(`${origin}/auth/register`, origin), "/auth/register");
assert.equal(getFriendInvitePath(`${origin}/auth/register?next=%2Fprofile`, origin), "/auth/register?next=%2Fprofile");
assert.equal(getFriendInvitePath("https://malicious.example/auth/register", origin), null);
assert.equal(getFriendInvitePath(`${origin}/profile`, origin), null);
assert.equal(getFriendInvitePath(`${origin}/auth/register.evil`, origin), null);
assert.equal(getFriendInvitePath(`${origin}/@malicious.example/auth/register`, origin), null);
assert.equal(getFriendInvitePath("not a URL", origin), null);

console.log("Friend invitation URL checks passed.");
