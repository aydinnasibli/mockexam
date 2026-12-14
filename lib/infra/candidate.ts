import 'server-only';
import { randomUUID } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/infra/db';
import { users } from '@/lib/db/schema';
import { clientIp, isRateLimited } from '@/lib/infra/rate-limit';

/**
 * Who is sitting this exam: a signed-in account, or a guest.
 *
 * Anyone may start and finish a paper without an account. Seeing the full
 * result needs one (see `app/results/[resultId]` and `app/claim-results`), and
 * the work done as a guest moves into the account the moment it exists.
 *
 * A guest is a random `guest_<uuid>` id held in an httpOnly cookie, with a
 * bare row in `users`, so every table keyed on a user id (sessions, played
 * audio, results) works for guests with no change to its shape. The id is
 * unguessable, so holding the cookie is what proves ownership. Guest rows are
 * kept out of the admin writing queue and swept after `GUEST_LIFETIME_DAYS`
 * (see `app/api/cron/sweep`).
 */

export const GUEST_COOKIE = 'tc_guest';
export const GUEST_PREFIX = 'guest_';
/** How long a guest's unclaimed work is kept, and the cookie's lifetime. */
export const GUEST_LIFETIME_DAYS = 30;

const GUEST_ID = /^guest_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function isGuestId(id: string | null | undefined): boolean {
  return typeof id === 'string' && id.startsWith(GUEST_PREFIX);
}

export interface Candidate {
  id: string;
  guest: boolean;
}

/** The guest id in this request's cookie, if it is well formed. */
export async function readGuestId(): Promise<string | null> {
  const value = (await cookies()).get(GUEST_COOKIE)?.value;
  return value && GUEST_ID.test(value) ? value : null;
}

/**
 * The signed-in user, else the guest from the cookie, else null.
 *
 * A signed-in account always wins, so a leftover guest cookie never shadows
 * the account it was (or will be) claimed into.
 */
export async function currentCandidate(): Promise<Candidate | null> {
  const { userId } = await auth();
  if (userId) return { id: userId, guest: false };
  const guestId = await readGuestId();
  return guestId ? { id: guestId, guest: true } : null;
}

/** Twenty new guests an hour per address is far above a school lab. */
const NEW_GUESTS_PER_HOUR = 20;

/**
 * Like `currentCandidate`, but mints a guest when there is nobody yet.
 *
 * Only for Server Actions and Route Handlers, the places a cookie can be
 * written. Called when an exam is STARTED, which is the first moment a visitor
 * needs an identity: reading a paper's briefing creates nothing.
 *
 * Returns null when this address is minting guests faster than any real
 * visitor would, which is what stops a script filling `users` by clearing its
 * cookie between calls.
 */
export async function currentOrNewCandidate(): Promise<Candidate | null> {
  const existing = await currentCandidate();
  if (existing) return existing;

  const ip = clientIp(await headers());
  if (await isRateLimited(`guest-new:${ip}`, NEW_GUESTS_PER_HOUR, 60 * 60_000)) return null;

  const id = `${GUEST_PREFIX}${randomUUID()}`;
  await db.insert(users).values({ id }).onConflictDoNothing({ target: users.id });
  (await cookies()).set(GUEST_COOKIE, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: GUEST_LIFETIME_DAYS * 24 * 60 * 60,
  });
  return { id, guest: true };
}

/**
 * A second, per-address budget for guests.
 *
 * A guest's own id is a cookie it can throw away, so a limit keyed on it alone
 * resets whenever the cookie does. Signed-in users are not checked here: their
 * id already is the identity.
 */
export async function guestIpLimited(
  candidate: Candidate,
  scope: string,
  limit: number,
  windowMs: number,
): Promise<boolean> {
  if (!candidate.guest) return false;
  const ip = clientIp(await headers());
  return isRateLimited(`${scope}-ip:${ip}`, limit, windowMs);
}
