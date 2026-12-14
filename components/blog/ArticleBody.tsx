import Link from 'next/link';
import type { Block } from '@/lib/domain/blog';
import { visiblePost } from '@/lib/domain/blog-posts';
import { typePath } from '@/lib/domain/exam-content';
import { BTN_PRIMARY_SM } from '@/components/ui/type-styles';

/*
 * Renders an article body. Running text is capped at the reading measure;
 * tables may use the full article column, scrolling inside their own box on a
 * phone rather than widening the page.
 */
export default function ArticleBody({ blocks }: { blocks: readonly Block[] }) {
  return (
    <div className="flex flex-col gap-5 text-[17px] leading-[1.75] text-ink-soft">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'h2':
            return (
              <h2 key={i} className="m-0 mt-6 max-w-[65ch] text-[clamp(1.375rem,2vw,1.625rem)] leading-snug font-bold text-ink">
                {block.text}
              </h2>
            );
          case 'h3':
            return (
              <h3 key={i} className="m-0 mt-2 max-w-[65ch] text-lg leading-snug font-semibold text-ink">
                {block.text}
              </h3>
            );
          case 'p':
            return <p key={i} className="m-0 max-w-[65ch]">{block.text}</p>;
          case 'ul':
          case 'ol': {
            const List = block.kind;
            return (
              <List key={i} className={`m-0 flex max-w-[65ch] flex-col gap-2 pl-6 ${block.kind === 'ul' ? 'list-disc' : 'list-decimal'}`}>
                {block.items.map((item) => <li key={item}>{item}</li>)}
              </List>
            );
          }
          case 'note':
            return (
              <p key={i} className="m-0 max-w-[65ch] rounded-sm border-l-4 border-ink/20 bg-surface-2 px-5 py-4 text-base">
                {block.text}
              </p>
            );
          case 'table':
            return (
              <figure key={i} className="m-0 flex flex-col gap-2">
                <div className="overflow-x-auto rounded-lg border border-rule bg-surface" tabIndex={0} role="region" aria-label={block.caption}>
                  {/* Only wide tables get a minimum width (and so scroll on a phone); two
                      columns fit a 375px screen as they are. */}
                  <table className={`w-full border-collapse text-left text-[15px] leading-normal ${block.head.length > 2 ? 'min-w-[32rem]' : ''}`}>
                    <caption className="border-b border-rule px-4 py-3 text-left text-[15px] font-semibold text-ink">
                      {block.caption}
                    </caption>
                    <thead>
                      <tr>
                        {block.head.map((h) => (
                          <th key={h} scope="col" className="border-b border-rule bg-surface-2 px-4 py-2.5 text-[13px] font-semibold text-ink-soft">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row) => (
                        <tr key={row.join('|')} className="border-b border-rule last:border-b-0">
                          {row.map((cell, c) =>
                            c === 0 ? (
                              <th key={c} scope="row" className="px-4 py-3 align-top font-mono text-[14px] font-semibold text-ink">{cell}</th>
                            ) : (
                              <td key={c} className="px-4 py-3 align-top text-ink-soft">{cell}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.note && <figcaption className="max-w-[65ch] text-sm text-ink-soft">{block.note}</figcaption>}
              </figure>
            );
          case 'related': {
            // A link to a draft would 404 in production, so it is simply left out there.
            const target = visiblePost(block.slug);
            if (!target) return null;
            return (
              <p key={i} className="m-0 max-w-[65ch] border-l-4 border-ink/20 pl-5 text-base">
                {block.text}{' '}
                <Link href={`/blog/${target.slug}`} className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                  {target.title}
                </Link>
              </p>
            );
          }
          case 'cta':
            return (
              <div key={i} className="mt-2 flex max-w-[65ch] flex-col items-start gap-4 rounded-lg border border-rule bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
                <p className="m-0 text-base text-ink">{block.text}</p>
                <Link href={typePath(block.type)} className={`${BTN_PRIMARY_SM} shrink-0`}>
                  {block.label}
                </Link>
              </div>
            );
        }
      })}
    </div>
  );
}
