/**
 * Every email Test Centre sends, as pure templates: subject, plain text and
 * HTML. No I/O, so each is unit-tested; `lib/infra/mail.ts` delivers them.
 *
 * Plain inline-styled HTML on purpose. Mail clients ignore stylesheets and
 * strip most CSS, and a single centred column in the site's ink-on-bone
 * colours reads the same in Gmail, Outlook and Proton.
 *
 * Any value that came from a user (a name, an exam title) goes through
 * `esc()` before it reaches HTML.
 */

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

const INK = '#1a1a1a';
const MUTE = '#6b6b6b';
const BONE = '#f7f6f2';
const RULE = '#e4e2dc';

export function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** A safe greeting name: trimmed, single-line, short; '' when there is none. */
function greetingName(name: string | null | undefined): string {
  return (name ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, 60);
}

function layout(opts: { heading: string; bodyHtml: string; cta?: { label: string; url: string } }): string {
  const cta = opts.cta
    ? `<p style="margin:28px 0 0"><a href="${esc(opts.cta.url)}" style="display:inline-block;background:${INK};color:${BONE};text-decoration:none;padding:12px 22px;border-radius:999px;font-size:14px">${esc(opts.cta.label)} →</a></p>`
    : '';
  return `<!doctype html><html lang="az"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:${BONE}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BONE}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${RULE};border-radius:16px">
<tr><td style="padding:32px 28px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:${INK};font-size:15px;line-height:1.6">
<p style="margin:0 0 20px;font-family:Menlo,Consolas,monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${MUTE}">Testcentre</p>
<h1 style="margin:0 0 16px;font-size:22px;font-weight:500;line-height:1.3">${esc(opts.heading)}</h1>
${opts.bodyHtml}
${cta}
</td></tr></table>
<p style="margin:16px 0 0;font-family:Arial,sans-serif;font-size:12px;color:${MUTE}">testcentre.az · Suallar üçün bu məktuba cavab yazın.</p>
</td></tr></table></body></html>`;
}

const p = (html: string) => `<p style="margin:0 0 12px">${html}</p>`;

/* ------------------------------------------------------------ contact reply */

/**
 * Automatic confirmation to someone who used the contact form.
 *
 * Deliberately contains NOTHING the visitor typed: not their name, subject or
 * message. The form accepts any address, so an echo would let anyone send
 * text of their choosing to a stranger's inbox from our domain.
 */
export function contactConfirmationEmail(): EmailContent {
  const subject = 'Mesajınızı aldıq — Testcentre';
  const text = [
    'Salam,',
    '',
    'Testcentre-ə yazdığınız mesajı aldıq. Komandamız onu oxuyub 24 saat ərzində cavab verəcək.',
    '',
    'Əlavə məlumat göndərmək istəsəniz, bu məktuba cavab yazın.',
    '',
    'Testcentre',
    'https://www.testcentre.az',
    '',
    'Bu mesajı siz göndərməmisinizsə, bu məktubu nəzərə almayın.',
  ].join('\n');
  const html = layout({
    heading: 'Mesajınızı aldıq',
    bodyHtml:
      p('Salam,') +
      p('Testcentre-ə yazdığınız mesajı aldıq. Komandamız onu oxuyub <strong>24 saat ərzində</strong> cavab verəcək.') +
      p('Əlavə məlumat göndərmək istəsəniz, bu məktuba cavab yazın.') +
      `<p style="margin:20px 0 0;font-size:13px;color:${MUTE}">Bu mesajı siz göndərməmisinizsə, bu məktubu nəzərə almayın.</p>`,
  });
  return { subject, text, html };
}

/* ---------------------------------------------------------------- welcome */

export function welcomeEmail(opts: { firstName?: string | null; examsUrl: string }): EmailContent {
  const name = greetingName(opts.firstName);
  const hello = name ? `Salam, ${name}!` : 'Salam!';
  const subject = 'Testcentre-ə xoş gəlmisiniz';
  const text = [
    hello,
    '',
    'Hesabınız hazırdır. Testcentre-də bütün sınaq imtahanları pulsuzdur: IELTS, TOEFL, SAT və ingilis dili səviyyə testləri.',
    '',
    'Necə işləyir:',
    '1. Sınaq seçin — hər biri rəsmi formatda və vaxt limiti ilə.',
    '2. Sınağı bitirin — nəticəni dərhal görürsünüz, e-poçtla da göndəririk.',
    '3. Hər sualın izahatına baxın və zəif yerlərinizi görün.',
    '',
    `Sınaqlara bax: ${opts.examsUrl}`,
    '',
    'Testcentre',
  ].join('\n');
  const html = layout({
    heading: name ? `Xoş gəlmisiniz, ${name}` : 'Xoş gəlmisiniz',
    bodyHtml:
      p('Hesabınız hazırdır. Testcentre-də bütün sınaq imtahanları <strong>pulsuzdur</strong>: IELTS, TOEFL, SAT və ingilis dili səviyyə testləri.') +
      `<ol style="margin:0 0 12px;padding-left:20px">
<li style="margin:0 0 6px">Sınaq seçin — hər biri rəsmi formatda və vaxt limiti ilə.</li>
<li style="margin:0 0 6px">Sınağı bitirin — nəticəni dərhal görürsünüz, e-poçtla da göndəririk.</li>
<li>Hər sualın izahatına baxın və zəif yerlərinizi görün.</li>
</ol>`,
    cta: { label: 'Sınaqlara bax', url: opts.examsUrl },
  });
  return { subject, text, html };
}

/* ----------------------------------------------------------------- result */

export interface ResultEmailModule {
  name: string;
  correct: number;
  total: number;
  percent: number;
  /** IELTS section band, when there is one. */
  band?: number;
  /** Essay still being graded. */
  pending?: boolean;
}

export interface ResultEmailInput {
  firstName?: string | null;
  examTitle: string;
  examType: string;
  attemptNumber: number;
  /** Normalised percentage, the fallback headline. */
  scorePercent: number;
  overallBand?: number;
  totalScaled?: number;
  durationSeconds: number;
  modules: ResultEmailModule[];
  reviewUrl: string;
}

/** The single most meaningful number for this exam type. */
export function resultHeadline(r: Pick<ResultEmailInput, 'examType' | 'scorePercent' | 'overallBand' | 'totalScaled' | 'modules'>): string {
  const pending = r.modules.some(m => m.pending);
  if (r.examType === 'ielts') {
    if (typeof r.overallBand === 'number' && !pending) return `Band ${r.overallBand.toFixed(1)}`;
    return 'Yazı hissəsi qiymətləndirilir';
  }
  if (r.examType === 'sat' && typeof r.totalScaled === 'number') return `${r.totalScaled} / 1600`;
  return `${Math.round(r.scorePercent)}%`;
}

function moduleLine(m: ResultEmailModule): string {
  if (m.pending) return 'qiymətləndirilir';
  if (typeof m.band === 'number') return `band ${m.band.toFixed(1)}`;
  return `${m.correct}/${m.total} · ${Math.round(m.percent)}%`;
}

function minutes(seconds: number): string {
  const m = Math.max(1, Math.round(seconds / 60));
  return `${m} dəq`;
}

export function resultEmail(r: ResultEmailInput): EmailContent {
  const name = greetingName(r.firstName);
  const headline = resultHeadline(r);
  const pending = r.modules.some(m => m.pending);
  const title = r.examTitle.replace(/[\r\n]+/g, ' ').trim();
  const subject = `Nəticəniz: ${title} — ${headline}`;
  const pendingNote = 'Yazı hissəniz süni intellekt tərəfindən rəsmi rubrika üzrə qiymətləndirilir. Nəticə səhifəsini açdıqda yoxlama başlayır və yekun bal orada görünür.';

  const text = [
    name ? `Salam, ${name}!` : 'Salam!',
    '',
    `"${title}" sınağını bitirdiniz (cəhd #${r.attemptNumber}, ${minutes(r.durationSeconds)}).`,
    '',
    `Nəticə: ${headline}`,
    '',
    ...r.modules.map(m => `- ${m.name}: ${moduleLine(m)}`),
    ...(pending ? ['', pendingNote] : []),
    '',
    `Cavablarınızı və hər sualın izahatını görün: ${r.reviewUrl}`,
    '',
    'Testcentre',
  ].join('\n');

  const rows = r.modules.map(m =>
    `<tr><td style="padding:10px 0;border-top:1px solid ${RULE}">${esc(m.name)}</td><td align="right" style="padding:10px 0;border-top:1px solid ${RULE};font-family:Menlo,Consolas,monospace;font-size:13px;color:${m.pending ? MUTE : INK}">${esc(moduleLine(m))}</td></tr>`,
  ).join('');

  const html = layout({
    heading: name ? `${name}, nəticəniz hazırdır` : 'Nəticəniz hazırdır',
    bodyHtml:
      p(`<strong>${esc(title)}</strong> sınağını bitirdiniz — cəhd #${r.attemptNumber}, ${esc(minutes(r.durationSeconds))}.`) +
      `<p style="margin:20px 0 4px;font-family:Menlo,Consolas,monospace;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:${MUTE}">Nəticə</p>
<p style="margin:0 0 16px;font-size:30px;font-weight:300;line-height:1.15;letter-spacing:-.02em">${esc(headline)}</p>` +
      (rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;font-size:14px">${rows}</table>` : '') +
      (pending ? `<p style="margin:0 0 12px;font-size:13px;color:${MUTE}">${esc(pendingNote)}</p>` : ''),
    cta: { label: 'Cavablara və izahatlara bax', url: r.reviewUrl },
  });

  return { subject, text, html };
}
