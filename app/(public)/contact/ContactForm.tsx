'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { sendContactMessage } from '@/lib/actions/contact';
import { MONO_LABEL } from '@/components/ui/type-styles';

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

  return (
    submitted ? (
        <div className="py-6 sm:py-10">
          <div className="mb-6 flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-correct" aria-hidden />
            <span className={`${MONO_LABEL} text-ink-mute`}>Qəbul edildi</span>
          </div>
          <p className="m-0 mb-3 text-heading-lg font-light leading-[1.05] tracking-[-0.035em] text-ink">
            Təşəkkür edirik.
          </p>
          <p className="m-0 mb-8 max-w-120 text-lede leading-[1.6] text-ink-soft">
            Mesajınız bizə çatdı. Növbəti 24 saat ərzində
            yazdığınız e-poçt ünvanına cavab yazacağıq.
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="cursor-pointer text-sm font-medium text-ink underline underline-offset-4 hover:text-accent-deep"
          >
            Yeni mesaj göndər
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="grid gap-x-9 sm:grid-cols-2">
            <div className="border-b border-rule pb-3.5 transition-colors focus-within:border-ink">
              <label htmlFor="contact-name" className={`${MONO_LABEL} mb-3 flex items-baseline gap-2 text-ink-mute`}>
                <span className="text-ink-faint" aria-hidden>01</span> Ad Soyad
              </label>
              <input
                id="contact-name"
                name="name"
                maxLength={100}
                required
                autoComplete="name"
                placeholder="Aysel Məmmədova"
                className="w-full border-none bg-transparent p-0 text-lede text-ink placeholder:text-ink-mute focus:ring-0 focus:outline-none"
              />
            </div>

            <div className="mt-7 border-b border-rule pb-3.5 transition-colors focus-within:border-ink sm:mt-0">
              <label htmlFor="contact-email" className={`${MONO_LABEL} mb-3 flex items-baseline gap-2 text-ink-mute`}>
                <span className="text-ink-faint" aria-hidden>02</span> E-poçt
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                maxLength={200}
                required
                autoComplete="email"
                placeholder="ad@nümunə.az"
                className="w-full border-none bg-transparent p-0 text-lede text-ink placeholder:text-ink-mute focus:ring-0 focus:outline-none"
              />
            </div>
          </div>

          {/* Subject — pills, not a dropdown. */}
          <fieldset className="mt-7 border-b border-rule pb-4">
            <legend className={`${MONO_LABEL} mb-3.5 flex items-baseline gap-2 text-ink-mute`}>
              <span className="text-ink-faint" aria-hidden>03</span> Mövzu
            </legend>
            <input type="hidden" name="subject" value={subject} />
            <div className="flex flex-wrap gap-1.75">
              {SUBJECTS.map((option) => {
                const active = option === subject;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSubject(option)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-btn px-4 py-2.25 text-note transition-colors duration-150 ${
                      active
                        ? "bg-ink font-medium text-bg"
                        : "border border-rule-strong text-ink-soft hover:border-ink hover:text-ink"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-7 border-b border-rule pb-3.5 transition-colors focus-within:border-ink">
            <label htmlFor="contact-message" className={`${MONO_LABEL} mb-3 flex items-baseline gap-2 text-ink-mute`}>
              <span className="text-ink-faint" aria-hidden>04</span> Mesaj
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={6}
              maxLength={MESSAGE_MAX}
              required
              onChange={(e) => setMessageLength(e.currentTarget.value.length)}
              placeholder="Nə baş verdi? Hansı imtahan?"
              className="w-full resize-y border-none bg-transparent p-0 text-lede leading-[1.6] text-ink placeholder:text-ink-mute focus:ring-0 focus:outline-none"
            />
            {/* Only worth a line once the limit is actually in reach. */}
            {messageLength > MESSAGE_MAX - 500 && (
              <div className={`${MONO_LABEL} mt-2 text-right tabular-nums text-ink-mute`}>
                {messageLength} / {MESSAGE_MAX}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-8">
            <button
              type="submit"
              disabled={sending}
              className="group inline-flex cursor-pointer items-center gap-2.5 rounded-btn bg-ink px-6.5 py-3.75 text-sm font-medium text-bg transition-colors duration-150 hover:bg-ink-hover active:translate-y-px disabled:opacity-60"
            >
              {sending ? 'Göndərilir…' : (<>Göndər <span aria-hidden className="transition-transform duration-150 group-hover:translate-x-0.5">→</span></>)}
            </button>
            <span className={`${MONO_LABEL} text-ink-mute`}>Məlumat paylaşılmır</span>
          </div>
        </form>
      )
  );
}
