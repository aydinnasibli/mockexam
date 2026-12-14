import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleBody from '@/components/blog/ArticleBody';
import ShareBar from '@/components/blog/ShareBar';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { FadeUp } from '@/components/ui/motion';
import { LABEL, LEDE, SECTION } from '@/components/ui/type-styles';
import { BLOG_AUTHOR, formatPostDate, readingMinutes, type Post } from '@/lib/domain/blog';
import { visiblePost, visiblePosts } from '@/lib/domain/blog-posts';
import { examContent } from '@/lib/domain/exam-content';
import {
  BASE_URL, ORGANIZATION_REF, absoluteUrl, breadcrumbSchema, entitySchema, faqSchema, jsonLd, pageMetadata,
  type Crumb,
} from '@/lib/shared/seo';

export function generateStaticParams() {
  return visiblePosts().map((post) => ({ slug: post.slug }));
}

/* Only the listed slugs exist; anything else is a 404, not an on-demand render. */
export const dynamicParams = false;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = visiblePost((await params).slug);
  if (!post) return {};
  const meta = pageMetadata({ title: post.metaTitle, description: post.metaDescription, path: `/blog/${post.slug}` });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: post.published, modifiedTime: post.updated },
    // A draft is only ever served off production, but say so anyway.
    ...(post.status === 'draft' ? { robots: { index: false, follow: false } } : {}),
  };
}

/** What the "how this was written" box says, by production mode. */
function productionNote(post: Post): string {
  return post.production === 'ai-assisted'
    ? 'Bu yazı süni intellekt köməyi ilə hazırlanıb. Dərc edilməzdən əvvəl hər faktiki iddia aşağıdakı rəsmi mənbələrlə tutuşdurulub və uyğun gəlməyən yerlər düzəldilib.'
    : `Bu yazı ${BLOG_AUTHOR} tərəfindən hazırlanıb və faktlar aşağıdakı rəsmi mənbələrlə yoxlanılıb.`;
}

export default async function BlogPost({ params }: Props) {
  const post = visiblePost((await params).slug);
  if (!post) notFound();

  const path = `/blog/${post.slug}`;
  const others = visiblePosts().filter((p) => p.slug !== post.slug).slice(0, 3);
  const trail: readonly Crumb[] = [
    { name: 'Ana səhifə', short: 'Ana', path: '/' },
    { name: 'Bloq', path: '/blog' },
    { name: post.title, short: 'Yazı', path },
  ];

  /*
   * `author` is the organisation node, the same one every page points at.
   * Google's helpful-content guidance warns against "made-up names" for
   * creators, so the byline names the publisher rather than inventing a person.
   * `citation` lists the sources the page itself prints.
   */
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${absoluteUrl(path)}#article`,
    headline: post.title,
    description: post.metaDescription,
    url: absoluteUrl(path),
    mainEntityOfPage: absoluteUrl(path),
    inLanguage: 'az',
    datePublished: post.published,
    dateModified: post.updated,
    author: ORGANIZATION_REF,
    publisher: ORGANIZATION_REF,
    about: post.topics
      .map((type) => examContent(type)?.entity)
      .filter((e) => e !== undefined)
      .map(entitySchema),
    image: `${BASE_URL}/opengraph-image`,
    citation: post.sources.map((s) => ({ '@type': 'CreativeWork', name: s.label, url: s.url })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(trail)) }} />
      {post.faq && post.faq.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(post.faq)) }} />
      )}
      <Breadcrumb trail={trail} />

      <article>
        <header className="border-b border-rule">
          {/* Same centred column as the body below, so title and text share one left edge. */}
          <FadeUp className="shell py-12 lg:py-16">
            <div className="mx-auto flex max-w-[52rem] flex-col gap-5">
            <span className={LABEL}>
              Bloq
              {post.status === 'draft' && (
                <span className="ml-2 rounded-sm bg-surface-3 px-1.5 py-0.5">Qaralama — saytda görünmür</span>
              )}
            </span>
            <h1 className="m-0 max-w-[24ch] text-balance text-[clamp(2rem,3.6vw,3rem)] leading-[1.12] font-bold tracking-[-0.02em] text-ink">
              {post.title}
            </h1>
            <p className={LEDE}>{post.lede}</p>
            <p className="m-0 font-mono text-[13px] text-ink-soft">
              {BLOG_AUTHOR} · <time dateTime={post.updated}>{formatPostDate(post.updated)}</time> · {readingMinutes(post)} dəq oxu
            </p>
            <ShareBar url={absoluteUrl(path)} title={post.title} />
            </div>
          </FadeUp>
        </header>

        <div className={SECTION}>
          <div className="shell">
            <div className="mx-auto max-w-[52rem]">
              <ArticleBody blocks={post.body} />

              {post.faq && post.faq.length > 0 && (
                <section className="mt-14 flex flex-col gap-4">
                  <h2 className="m-0 text-[clamp(1.375rem,2vw,1.625rem)] leading-snug font-bold text-ink">Tez-tez verilən suallar</h2>
                  <div className="flex max-w-[65ch] flex-col border-t border-rule">
                    {post.faq.map((item) => (
                      <details key={item.q} className="group border-b border-rule">
                        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-semibold text-ink">
                          {item.q}
                          <svg className="h-5 w-5 shrink-0 text-ink transition-transform duration-150 group-open:rotate-180" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M5 7.5l5 5 5-5" />
                          </svg>
                        </summary>
                        <p className="m-0 pb-4 text-base leading-[1.7] text-ink-soft">{item.a}</p>
                      </details>
                    ))}
                  </div>
                </section>
              )}

              <div className="mt-14 border-t border-rule pt-8">
                <ShareBar url={absoluteUrl(path)} title={post.title} label="Yazı faydalı oldusa, paylaşın" />
              </div>

              <footer className="mt-10 flex max-w-[65ch] flex-col gap-4 rounded-lg border border-rule bg-surface-2 p-6 text-[15px] leading-relaxed text-ink-soft">
                <div className="flex flex-col gap-1">
                  <p className="m-0 font-semibold text-ink">Bu yazı necə hazırlanıb</p>
                  <p className="m-0">{productionNote(post)}</p>
                </div>
                <div className="flex flex-col gap-1">
                  <p className="m-0 font-semibold text-ink">Mənbələr</p>
                  <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
                    {post.sources.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} rel="noopener" className="inline-block py-2.5 text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="m-0">
                  İlk dərc: {formatPostDate(post.published)}. Son yenilənmə: {formatPostDate(post.updated)}. Səhv görsəniz,{' '}
                  <Link href="/contact" className="text-ink underline underline-offset-4">bizə yazın</Link>.
                </p>
              </footer>
            </div>
          </div>
        </div>
      </article>

      {/* More posts, so a finished article is not a dead end. */}
      {others.length > 0 && (
        <section className={`${SECTION} bg-surface-2`}>
          <div className="shell">
            <div className="mx-auto flex max-w-[52rem] flex-col gap-6">
              <h2 className="m-0 text-[clamp(1.375rem,2vw,1.625rem)] leading-snug font-bold text-ink">Digər yazılar</h2>
              <ul role="list" className="m-0 flex list-none flex-col border-t border-rule p-0">
                {others.map((o) => (
                  <li key={o.slug} className="border-b border-rule">
                    <Link href={`/blog/${o.slug}`} className="group flex flex-col gap-1 py-5">
                      <h3 className="m-0 text-lg leading-snug font-semibold text-ink group-hover:underline group-hover:decoration-ink/30 group-hover:underline-offset-4">
                        {o.title}
                      </h3>
                      <span className="font-mono text-[13px] text-ink-soft">
                        {formatPostDate(o.updated)} · {readingMinutes(o)} dəq oxu
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
