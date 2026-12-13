import type { ReactNode } from 'react';
import { FadeUp } from '@/components/ui/motion';
import { CARD, H1, LABEL, LEDE } from '@/components/ui/type-styles';

/**
 * The frame every legal page shares: a header (title, last update, what the
 * document covers), then the document itself in a white card at reading
 * width, with its contents list in a sticky column beside it on desktop.
 */
export default function LegalPage({
  title,
  updated,
  intro,
  toc,
  children,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  toc: readonly { id: string; title: string }[];
  children: ReactNode;
}) {
  return (
    <>
      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-5 py-12 lg:py-16">
          <span className={LABEL}>Hüquqi</span>
          <h1 className={H1}>{title}</h1>
          <p className="m-0 font-mono text-[13px] text-ink-soft">Son yenilənmə: {updated}</p>
          <p className={LEDE}>{intro}</p>
        </FadeUp>
      </section>

      <section className="border-b border-rule bg-surface-2 py-12 lg:py-16">
        <div className="shell grid items-start gap-8 lg:grid-cols-12">
          <nav aria-label="Bu səhifədə" className="hidden lg:sticky lg:top-22 lg:col-span-3 lg:block">
            <p className={`${LABEL} m-0 mb-3`}>Bu səhifədə</p>
            <ol role="list" className="m-0 flex flex-col border-l border-rule p-0">
              {toc.map((item, i) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="-ml-px flex min-h-9 items-baseline gap-2 border-l-2 border-transparent py-1.5 pl-4 text-sm text-ink-soft transition-colors duration-150 hover:border-ink hover:text-ink"
                  >
                    <span className="font-mono text-[12px] tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className={`${CARD} min-w-0 p-6 sm:p-10 lg:col-span-9`}>
            <div className="flex max-w-[70ch] flex-col">{children}</div>
          </article>
        </div>
      </section>
    </>
  );
}

/** One numbered section of a legal document. */
export function LegalSection({
  id,
  n,
  title,
  children,
}: {
  id: string;
  n: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-rule py-8 first:border-t-0 first:pt-0 last:pb-0">
      <h2 className="m-0 mb-4 flex items-baseline gap-3 text-xl leading-snug font-semibold text-ink">
        <span className="font-mono text-[13px] font-semibold text-ink-soft tabular-nums">{String(n).padStart(2, '0')}</span>
        {title}
      </h2>
      <div className="flex flex-col gap-4 text-base leading-[1.75] text-ink-soft">{children}</div>
    </section>
  );
}

/** Plain-text section content: paragraphs split on blank lines. */
export function LegalText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n\n').map((para, i) => (
        <p key={i} className="m-0 whitespace-pre-line">{para}</p>
      ))}
    </>
  );
}
