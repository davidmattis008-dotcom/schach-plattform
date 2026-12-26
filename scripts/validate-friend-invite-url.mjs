import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getFriendInvitePath, getFriendInviteText } from "../lib/friend-invite-url.ts";

const origin = "https://chesscage.example";

const inviteText = getFriendInviteText(`${origin}/auth/register`);
assert.equal(inviteText, `Ich lade dich zu CHESSCAGE ein. Registriere dich hier: ${origin}/auth/register`);
assert.doesNotMatch(inviteText, /schach|spielen/i);

assert.equal(getFriendInvitePath(`${origin}/auth/register`, origin), "/auth/register");
assert.equal(getFriendInvitePath(`${origin}/auth/register?next=%2Fprofile`, origin), "/auth/register?next=%2Fprofile");
assert.equal(getFriendInvitePath("https://malicious.example/auth/register", origin), null);
assert.equal(getFriendInvitePath(`${origin}/profile`, origin), null);
assert.equal(getFriendInvitePath(`${origin}/auth/register.evil`, origin), null);
assert.equal(getFriendInvitePath(`${origin}/@malicious.example/auth/register`, origin), null);
assert.equal(getFriendInvitePath("not a URL", origin), null);

const friendsPage = await readFile(new URL("../components/social-hub.tsx", import.meta.url), "utf8");
assert.doesNotMatch(friendsPage, /create_chess_challenge|respond_chess_challenge|list_my_chess_challenges|\/online\/partie|Herausfordern|Partie öffnen|Annehmen & spielen/);

console.log("Friend invitation and no-play-action checks passed.");
