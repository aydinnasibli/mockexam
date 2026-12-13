/**
 * Test Centre is free: every active paper is open to any signed-in account.
 *
 * The Epoint checkout, its webhook, reconciliation and the first-exam-free
 * promotion are kept in the codebase but switched off by this flag. Turning
 * payments back on means setting it to `true` AND restoring the purchase gate
 * in `lib/db/entitlements.ts` and the buy card on the exam page.
 */
export const PAYMENTS_ENABLED = false;
