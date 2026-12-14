import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { ArrowRight } from 'lucide-react';
import ClosingBand from '@/components/layout/ClosingBand';
import { FadeUp, Reveal } from '@/components/ui/motion';
import { BTN_ON_NAVY, H1, LABEL, LEDE, SECTION } from '@/components/ui/type-styles';
import { formatPostDate, readingMinutes, type Post } from '@/lib/domain/blog';
import { examContent } from '@/lib/domain/exam-content';
import { visiblePosts } from '@/lib/domain/blog-posts';
import {
  breadcrumbSchema, itemListSchema, jsonLd, pageMetadata, webPageSchema, type Crumb,
} from '@/lib/shared/seo';

const TITLE = 'Bloq: IELTS və ingilis dili üzrə bələdçilər';
const DESCRIPTION =
  'İmtahan formatları, bal hesablanması və ingilis dili səviyyələri haqqında rəsmi mənbələrə əsaslanan aydın bələdçilər.';

const TRAIL: readonly Crumb[] = [
  { name: 'Ana səhifə', short: 'Ana', path: '/' },
  { name: 'Bloq', path: '/blog' },
];

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: '/blog' });

/*
 * With nothing published the index 404s rather than serving an empty list: an
 * empty, indexable "Bloq" page is thin content, and the nav and footer hide the
 * link in the same case (see `visiblePosts`).
 */
/** Short exam labels for a post's topics ("IELTS", "CEFR"). */
function topicLabels(post: Post): string[] {
  return post.topics.map((t) => examContent(t)?.shortLabel).filter((l): l is string => Boolean(l));
}

export default function BlogIndex() {
  const posts = visiblePosts();
  if (posts.length === 0) notFound();
  const [featured, ...rest] = posts;

  const schema = webPageSchema({
    type: 'CollectionPage',
    path: '/blog',
    name: TITLE,
    description: DESCRIPTION,
    mainEntity: itemListSchema(posts.map((p) => ({ name: p.title, path: `/blog/${p.slug}` }))),
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(TRAIL)) }} />
      <Breadcrumb trail={TRAIL} />

      {/* ── Masthead ── */}
      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-4 py-12 lg:py-16">
          <span className={LABEL}>Bloq</span>
          <h1 className={H1}>İmtahanlara hazırlıq bələdçiləri</h1>
          <p className={LEDE}>{DESCRIPTION}</p>
        </FadeUp>
      </section>

      {/* ── Newest post, featured: the ink panel the homepage uses for its
          strongest moments, so the blog reads as part of the same site. ── */}
      <section className={`${SECTION} bg-surface-2`}>
        <div className="shell flex flex-col gap-12">
          <Reveal>
            <Link
              href={`/blog/${featured.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg bg-primary text-on-primary"
            >
              <div className="flex flex-col gap-5 p-8 sm:p-10 lg:p-14">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="rounded-sm bg-on-primary/10 px-2 py-1 text-[13px] font-semibold">Ən yeni</span>
                  {topicLabels(featured).map((t) => (
                    <span key={t} className="rounded-sm border border-on-primary/25 px-2 py-1 text-[13px] font-semibold">{t}</span>
                  ))}
                  {featured.status === 'draft' && <span className="rounded-sm bg-bg px-2 py-1 text-[13px] font-semibold text-ink">Qaralama</span>}
                  <span className="font-mono text-[13px] text-primary-soft sm:ml-2">
                    {formatPostDate(featured.updated)} · {readingMinutes(featured)} dəq oxu · {featured.sources.length} rəsmi mənbə
                  </span>
                </span>
                <h2 className="m-0 max-w-[26ch] text-balance text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.15] font-bold tracking-[-0.02em] group-hover:underline group-hover:decoration-on-primary/40 group-hover:underline-offset-[6px]">
                  {featured.title}
                </h2>
                <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-primary-soft">{featured.lede}</p>
                <span className="mt-2 inline-flex min-h-12 w-fit items-center gap-2 rounded-btn bg-bg px-6 text-[15px] font-semibold text-ink transition-colors group-hover:bg-surface-2">
                  Oxu <ArrowRight size={16} aria-hidden />
                </span>
              </div>
            </Link>
          </Reveal>

          {/* ── The rest, as an editorial list: it reads as well with one post
              as with fifty, where a card grid leaves holes. ── */}
          {rest.length > 0 && (
            <Reveal className="flex flex-col gap-4">
              <h2 className="m-0 text-xl font-semibold text-ink">Bütün yazılar</h2>
              <ul role="list" className="m-0 flex list-none flex-col border-t border-rule p-0">
                {rest.map((post) => (
                  <li key={post.slug} className="border-b border-rule">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group grid gap-3 py-6 md:grid-cols-12 md:gap-8"
                    >
                      <span className="flex flex-wrap items-center gap-2 font-mono text-[13px] text-ink-soft md:col-span-3 md:flex-col md:items-start md:gap-1">
                        <span>{formatPostDate(post.updated)}</span>
                        <span>{readingMinutes(post)} dəq oxu</span>
                      </span>
                      <span className="flex flex-col gap-2 md:col-span-9">
                        <span className="flex flex-wrap gap-2">
                          {topicLabels(post).map((t) => (
                            <span key={t} className="rounded-sm bg-surface-3 px-2 py-0.5 text-[13px] font-semibold text-ink">{t}</span>
                          ))}
                          {post.status === 'draft' && <span className="rounded-sm bg-bg px-2 py-0.5 text-[13px] font-semibold text-ink-soft">Qaralama</span>}
                        </span>
                        <h3 className="m-0 text-[clamp(1.25rem,1.8vw,1.5rem)] leading-snug font-bold text-ink group-hover:underline group-hover:decoration-ink/30 group-hover:underline-offset-4">
                          {post.title}
                        </h3>
                        <span className="max-w-[65ch] text-base leading-relaxed text-ink-soft">{post.lede}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </div>
      </section>

      <ClosingBand
        title="Oxuduğunuzu sınaqda yoxlayın"
        body="Rəsmi formatda, vaxt limiti ilə pulsuz sınaq imtahanları."
        action={<Link href="/exams" className={BTN_ON_NAVY}>Sınaqlara baxın</Link>}
      />
    </>
  );
}
