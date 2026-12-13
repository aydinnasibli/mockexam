import 'server-only';
import { Resend } from 'resend';
import { captureException, captureMessage } from '@/lib/infra/observability';
import type { EmailContent } from '@/lib/domain/emails';

/*
 * Every email Test Centre sends goes through here, via Resend.
 *
 * Addresses live in code; only the API key is in the environment, because it
 * is the only secret. `mail.testcentre.az` is the domain verified in
 * Resend, so every sender must be on it.
 *
 * Replies to automatic mail land in the support inbox.
 */
export const SUPPORT_INBOX = 'testcentreaz@proton.me';
export const MAIL_FROM = 'Testcentre <noreply@mail.testcentre.az>';
export const CONTACT_FROM = 'Testcentre əlaqə <noreply@mail.testcentre.az>';

export interface OutgoingMail extends EmailContent {
  to: string;
  from?: string;
  replyTo?: string;
  /**
   * Resend refuses a second send with the same key for 24 hours. Set it on
   * every email a retry could repeat (webhook redelivery, a re-run action).
   */
  idempotencyKey?: string;
}

/** True when an API key is configured; nothing is sent without one. */
export function mailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Send one email. Never throws: a failed email must not fail the sign-up,
 * submission or form that triggered it. Returns whether Resend accepted it.
 */
export async function sendMail(mail: OutgoingMail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    void captureMessage('RESEND_API_KEY is not configured; email not sent', {
      level: 'warning',
      extra: { subject: mail.subject },
    });
    return false;
  }

  try {
    // The SDK reports API failures (bad key, unverified domain) in `error`
    // rather than throwing; the catch only sees network faults.
    const { error } = await new Resend(apiKey).emails.send(
      {
        from: mail.from ?? MAIL_FROM,
        to: mail.to,
        replyTo: mail.replyTo ?? SUPPORT_INBOX,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      },
      mail.idempotencyKey ? { idempotencyKey: mail.idempotencyKey } : undefined,
    );
    if (error) throw new Error(`Resend ${error.name}: ${error.message}`);
    return true;
  } catch (err) {
    void captureException(err, { tags: { action: 'sendMail' }, extra: { subject: mail.subject } });
    return false;
  }
}
