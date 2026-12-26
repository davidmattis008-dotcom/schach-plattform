import assert from "node:assert/strict";
import { getUsernameModerationError } from "../lib/username-moderation.ts";

for (const username of ["ChessCage", "Knight_42", "D4vidChess"]) {
  assert.equal(getUsernameModerationError(username), null, `${username} should be allowed`);
}

for (const username of ["H1tl3r", "f_u_c_k", "fuuuuuck", "pútä", "siktir", "blyat"]) {
  assert.ok(getUsernameModerationError(username), `${username} should be rejected`);
}

console.log("Username moderation checks passed.");
