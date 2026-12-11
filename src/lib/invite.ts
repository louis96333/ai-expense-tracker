import "server-only";
import crypto from "crypto";

// Invite code for the shared ledger (signup and "join" from the account menu).
// Set SHARED_INVITE_CODE in .env.local. If it isn't set, nobody can join the shared ledger.
export function isValidInviteCode(code: string) {
  const expected = process.env.SHARED_INVITE_CODE;
  if (!expected) {
    console.warn("SHARED_INVITE_CODE is not set: joining the shared ledger is disabled");
    return false;
  }
  // Constant-time compare (via fixed-length hashes) so response timing doesn't leak the code.
  const hash = (s: string) => crypto.createHash("sha256").update(s).digest();
  return crypto.timingSafeEqual(hash(code), hash(expected));
}
