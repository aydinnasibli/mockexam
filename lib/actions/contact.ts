'use server';

import { headers } from 'next/headers';
import { after } from 'next/server';
import { z } from 'zod';
import { isRateLimited, clientIp } from '@/lib/infra/rate-limit';
import { captureMessage } from '@/lib/infra/observability';
import { CONTACT_FROM, SUPPORT_INBOX, mailEnabled, sendMail } from '@/lib/infra/mail';
import { contactConfirmationEmail, esc } from '@/lib/domain/emails';

const schema = z.object({
  name: z.string().trim().min(1, 'Ad tələb olunur').max(100),
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(200),
  subject: z.string().trim().min(1).max(100),
  message: z.string().trim().min(5, 'Mesaj çox qısadır').max(5000),
});

export type ContactResult = { ok: true } | { ok: false; error: string };

/**
 * Makes a visitor-supplied string safe to interpolate into a mail header.
 *
 * `name` and `subject` go into `Reply-To` and `Subject`. Zod's `.trim()` only
 * strips the ends, so a CR/LF (or a bare quote in the display name) inside the
 * value would otherwise be handed to the header builder verbatim.
 */
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').replace(/["\\]/g, '').trim();
}

export async function sendContactMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Məlumatlar düzgün deyil' };
  }
  const { name, email, subject, message } = parsed.data;

  // Public endpoint — rate limit by IP so it can't be used to spam the inbox.
  const h = await headers();
  if (await isRateLimited(`contact:${clientIp(h)}`, 3, 10 * 60_000)) {
    return { ok: false, error: 'Çox tez-tez mesaj göndərdiniz. Bir az sonra yenidən cəhd edin.' };
  }

  if (!mailEnabled()) {
    void captureMessage('Contact form mail is not configured', { level: 'error' });
    return { ok: false, error: 'Mesaj göndərmə xidməti hazırda əlçatan deyil. Zəhmət olmasa e-poçt ilə yazın.' };
  }

  const headerName = headerSafe(name);
  // To the support inbox. The visitor's address goes in Reply-To so a reply
  // reaches them directly; headerSafe strips quotes, so the quoted display
  // name can't break out.
  const delivered = await sendMail({
    to: SUPPORT_INBOX,
    from: CONTACT_FROM,
    replyTo: `"${headerName}" <${email}>`,
    subject: headerSafe(`[Əlaqə: ${subject}] ${headerName}`),
    text: `Ad: ${name}\nE-poçt: ${email}\nMövzu: ${subject}\n\n${message}`,
    html: `<pre style="font-family:inherit;white-space:pre-wrap">${esc(`Ad: ${name}\nE-poçt: ${email}\nMövzu: ${subject}\n\n${message}`)}</pre>`,
  });
  if (!delivered) {
    return { ok: false, error: 'Mesaj göndərilə bilmədi. Bir az sonra yenidən cəhd edin.' };
  }

  /*
   * Automatic confirmation to the visitor, after the response is sent.
   *
   * The form accepts any address, so this could be aimed at a stranger. Two
   * limits keep that harmless: the template echoes nothing the visitor typed
   * (see `contactConfirmationEmail`), and one address gets at most one
   * confirmation an hour however many IPs submit for it.
   */
  after(async () => {
    if (await isRateLimited(`contact-confirm:${email.toLowerCase()}`, 1, 60 * 60_000)) return;
    await sendMail({ to: email, ...contactConfirmationEmail() });
  });

  return { ok: true };
}
