'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { sendContactMessage } from '@/lib/actions/contact';
import { BTN_PRIMARY } from '@/components/ui/type-styles';

const FIELD_LABEL = 'mb-2 block text-[13px] font-semibold text-ink';
const FIELD =
  'block w-full rounded-btn border border-rule bg-surface px-4 text-base text-ink placeholder:text-ink-mute transition-colors duration-150 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none';

/** Replaces the old <select>: the subject is chosen from pills, and the choice
 *  is submitted through a hidden field so the server action sees the same
 *  `subject` value it always did. */
const SUBJECTS = ['Texniki dəstək', 'Ödəniş', 'Akademik sual', 'Tərəfdaşlıq', 'Başqa'];

/** Mirrors the server action's `message` limit — the counter is only shown once
 *  the writer is close enough to it for the number to matter. */
const MESSAGE_MAX = 5000;

/**
 * The contact form and its sent state — the only part of `/contact` that needs
 * the browser. The page around it stays a server component.
 */
export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [messageLength, setMessageLength] = useState(0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    setSending(true);
    try {
      const result = await sendContactMessage({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        subject: String(data.get('subject') ?? ''),
        message: String(data.get('message') ?? ''),
      });
      if (result.ok) {
        setSubmitted(true);
        form.reset();
        setMessageLength(0);
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error('Gözlənilməz xəta. Bir az sonra yenidən cəhd edin.');
    } finally {
      setSending(false);
    }
  }

  return submitted ? (
    <div role="status" className="enter flex flex-col items-start gap-4 rounded-btn bg-correct-soft p-6">
      <span className="text-[13px] font-semibold text-correct">Qəbul edildi</span>
      <p className="m-0 text-2xl font-bold text-ink">Təşəkkür edirik</p>
      <p className="m-0 max-w-[60ch] text-base text-ink-soft">
        Mesajınız bizə çatdı. Növbəti 24 saat ərzində yazdığınız e-poçt
        ünvanına cavab yazacağıq.
      </p>
      <button
        type="button"
        onClick={() => setSubmitted(false)}
        className="min-h-11 cursor-pointer text-[15px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink"
      >
        Yeni mesaj göndər
      </button>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={FIELD_LABEL}>Ad Soyad</label>
          <input
            id="contact-name"
            name="name"
            maxLength={100}
            required
            autoComplete="name"
            placeholder="Aysel Məmmədova"
            className={`${FIELD} h-12`}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className={FIELD_LABEL}>E-poçt</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            maxLength={200}
            required
            autoComplete="email"
            placeholder="ad@nümunə.az"
            className={`${FIELD} h-12`}
          />
        </div>
      </div>

      <fieldset className="m-0 border-0 p-0">
        <legend className={FIELD_LABEL}>Mövzu</legend>
        <input type="hidden" name="subject" value={subject} />
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((option) => {
            const active = option === subject;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setSubject(option)}
                aria-pressed={active}
                className={`min-h-11 cursor-pointer rounded-btn px-4 text-[15px] font-semibold transition-colors duration-150 ${
                  active
                    ? 'border border-primary bg-primary text-on-primary'
                    : 'border border-rule bg-surface text-ink hover:bg-surface-2'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="contact-message" className={FIELD_LABEL}>Mesaj</label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          maxLength={MESSAGE_MAX}
          required
          onChange={(e) => setMessageLength(e.currentTarget.value.length)}
          placeholder="Nə baş verdi? Hansı imtahan?"
          className={`${FIELD} resize-y py-3 leading-[1.6]`}
        />
        {/* Only worth a line once the limit is actually in reach. */}
        {messageLength > MESSAGE_MAX - 500 && (
          <div className="mt-2 text-right font-mono text-[13px] text-ink-soft tabular-nums">
            {messageLength} / {MESSAGE_MAX}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" disabled={sending} className={`${BTN_PRIMARY} disabled:cursor-wait disabled:opacity-60`}>
          {sending ? 'Göndərilir…' : 'Göndər'}
        </button>
        <span className="text-sm text-ink-soft">Məlumatınız üçüncü tərəflə paylaşılmır.</span>
      </div>
    </form>
  );
}
