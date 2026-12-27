import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import manifestRoute from "../app/manifest.ts";
import { FRIEND_INVITE_URL, getFriendInviteText } from "../lib/friend-invite-url.ts";

const inviteText = getFriendInviteText(FRIEND_INVITE_URL);
assert.equal(FRIEND_INVITE_URL, "https://www.chesscage.com/auth/register");
assert.equal(inviteText, `Ich lade dich zu CHESSCAGE ein. Registriere dich hier: ${FRIEND_INVITE_URL}`);
assert.doesNotMatch(inviteText, /schach|spielen/i);

const friendsPage = await readFile(new URL("../components/social-hub.tsx", import.meta.url), "utf8");
assert.doesNotMatch(friendsPage, /create_chess_challenge|respond_chess_challenge|list_my_chess_challenges|\/online\/partie|Herausfordern|Partie öffnen|Annehmen & spielen/);
assert.match(friendsPage, /navigator\.share\(/);
assert.match(friendsPage, /navigator\.clipboard\?\.writeText/);
assert.match(friendsPage, /Einladungslink wurde kopiert/);
assert.doesNotMatch(friendsPage, /wa\.me|discord\.com\/app|invite-share-options|prepareDiscordInvite/);
assert.match(friendsPage, /onClick=\{\(\) => void shareRegistrationLink\(\)\}/);
assert.match(friendsPage, /Teilen und Kopieren werden von diesem Browser nicht unterstützt/);
assert.match(friendsPage, /Einladungslink konnte nicht geteilt werden/);
assert.doesNotMatch(friendsPage, /Einladung wurde geteilt|Teilen abgebrochen/);
assert.doesNotMatch(friendsPage, /execCommand|mailto:|QR-Code scannen|href=\{registrationUrl/);
assert.doesNotMatch(friendsPage, /bg-green-\d+|hover:bg-green-\d+/);
assert.match(friendsPage, /size=\{256\}/);
assert.match(friendsPage, /marginSize=\{4\}/);
assert.doesNotMatch(friendsPage, /QR-Code wird geladen/);
assert.match(friendsPage, /Freunde einladen/);
assert.match(friendsPage, /aria-label="Freundschaftsanfragen öffnen"/);
assert.doesNotMatch(friendsPage, /<h2 className="font-semibold text-white">Freundschaftsanfragen/);
assert.ok(friendsPage.indexOf("Dein Freundeslink") < friendsPage.indexOf('aria-labelledby="friends-heading"'));
assert.ok(friendsPage.indexOf('aria-labelledby="friends-heading"') < friendsPage.indexOf('aria-label="Freundschaftsanfragen öffnen"'));
assert.doesNotMatch(friendsPage, /Weitere Freundesfunktionen|Freunde verwalten|Blockierte Nutzer|blockUser|unblockUser|removeFriend|Blockieren|Entblocken|Entfernen|list_my_blocked_users|remove_friend|block_user|unblock_user/);

const navigation = await readFile(new URL("../app/navigation.tsx", import.meta.url), "utf8");
assert.match(navigation, /aria-label="Mobile-Hauptnavigation" className="mobile-bottom-nav fixed/);
assert.doesNotMatch(navigation, /pathname === "\/freunde" \? "hidden"/);

const friendsRoute = await readFile(new URL("../app/freunde/page.tsx", import.meta.url), "utf8");
assert.doesNotMatch(friendsRoute, /← Übersicht/);
assert.match(friendsRoute, /pb-28/);

const profileView = await readFile(new URL("../app/profile/profile-view.tsx", import.meta.url), "utf8");
assert.match(profileView, /viewerId !== profile\.id && relationshipStatus === "friend"/);
assert.match(profileView, /<header className="flex items-center justify-between gap-4">[\s\S]*?Freund entfernen/);
assert.match(profileView, /Freund entfernen/);
assert.match(profileView, /rpc\("remove_friend", \{ p_other_user_id: profile\.id \}\)/);
assert.match(profileView, /Freund konnte nicht entfernt werden/);
assert.match(profileView, /setRelationshipStatus\("none"\)/);

const registrationMetadata = await readFile(new URL("../app/auth/register/layout.tsx", import.meta.url), "utf8");
assert.match(registrationMetadata, /title: "CHESSCAGE – Registrieren"/);
assert.match(registrationMetadata, /description: "Erstelle deinen Account bei CHESSCAGE\."/);
assert.match(registrationMetadata, /url: registrationUrl/);
assert.match(registrationMetadata, /url: shareImageUrl/);
assert.match(registrationMetadata, /https:\/\/www\.chesscage\.com\/auth\/register/);
assert.match(registrationMetadata, /https:\/\/www\.chesscage\.com\/logo\.png/);
assert.doesNotMatch(registrationMetadata, /noindex/);

const proxy = await readFile(new URL("../proxy.ts", import.meta.url), "utf8");
assert.match(proxy, /pathname === "\/auth\/register"/);

const manifest = manifestRoute();
assert.equal(manifest.scope, "/");
assert.equal(manifest.start_url, "/");
assert.deepEqual(manifest.launch_handler, { client_mode: "navigate-existing" });
assert.deepEqual(manifest.related_applications, [{ platform: "webapp", url: "https://www.chesscage.com/manifest.webmanifest" }]);

const installation = await readFile(new URL("../lib/pwa-installation.ts", import.meta.url), "utf8");
assert.match(installation, /getInstalledRelatedApps/);
assert.match(installation, /https:\/\/www\.chesscage\.com\/manifest\.webmanifest/);

const installLink = await readFile(new URL("../components/install-app-link.tsx", import.meta.url), "utf8");
assert.match(installLink, /isAppInstalled\(\)\.then/);
assert.match(installLink, /Schon installiert\?/);
assert.match(installLink, /markAppInstalled\(\)/);

const installationPage = await readFile(new URL("../app/installieren/page.tsx", import.meta.url), "utf8");
assert.match(installationPage, /type Platform = .*"linux"/);
assert.match(installationPage, /label: "Linux"/);
assert.match(installationPage, /id: "linux"[\s\S]*?label: "Linux"[\s\S]*?label: "Browser öffnen", href: "https:\/\/www\.chesscage\.com\/installieren", target: "_blank"/);
assert.match(installationPage, /Chrome, Chromium oder Edge/);
assert.match(installationPage, /Firefox unterstützt unter Linux derzeit keine native PWA-Installation/);

console.log("Friend invitation, PWA manifest, and registration preview checks passed.");
