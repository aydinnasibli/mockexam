import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Breadcrumb from '@/components/ui/Breadcrumb';
import { FadeUp } from '@/components/ui/motion';
import { CARD, H1, H2, LABEL, LEDE, SECTION } from '@/components/ui/type-styles';
import { BLOG_AUTHOR, formatPostDate, readingMinutes } from '@/lib/domain/blog';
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
export default function BlogIndex() {
  const posts = visiblePosts();
  if (posts.length === 0) notFound();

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

      <section className="border-b border-rule">
        <FadeUp className="shell flex flex-col gap-4 py-12 lg:py-16">
          <span className={LABEL}>Bloq</span>
          <h1 className={H1}>İmtahanlara hazırlıq bələdçiləri</h1>
          <p className={LEDE}>{DESCRIPTION}</p>
        </FadeUp>
      </section>

      <section className={`${SECTION} bg-surface-2`}>
        <ul role="list" className="shell m-0 grid list-none gap-5 p-0 md:grid-cols-2 xl:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className={`${CARD} group flex h-full flex-col gap-3 p-6 transition-colors duration-150 hover:border-ink-mute`}
              >
                <span className="font-mono text-[13px] text-ink-soft">
                  {formatPostDate(post.updated)} · {readingMinutes(post)} dəq
                  {post.status === 'draft' && <span className="ml-2 rounded-sm bg-surface-3 px-1.5 py-0.5 font-sans font-semibold">Qaralama</span>}
                </span>
                <h2 className="m-0 text-xl leading-snug font-semibold text-ink group-hover:underline group-hover:decoration-ink/30 group-hover:underline-offset-4">
                  {post.title}
                </h2>
                <p className="m-0 line-clamp-3 text-base leading-relaxed text-ink-soft">{post.lede}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={SECTION}>
        <div className="shell flex flex-col gap-4">
          <h2 className={H2}>Necə yazırıq</h2>
          <div className="flex max-w-[65ch] flex-col gap-4 text-base leading-[1.75] text-ink-soft">
            <p className="m-0">
              Bloqdakı yazıları {BLOG_AUTHOR} hazırlayır. Hər yazının sonunda faktların yoxlandığı rəsmi mənbələr
              göstərilir: imtahan təşkilatçılarının və Avropa Şurasının öz səhifələri.
            </p>
            <p className="m-0">
              Bəzi yazılar süni intellekt köməyi ilə hazırlanır. Belə yazılarda hər faktiki iddia dərc edilməzdən əvvəl
              rəsmi mənbələrlə tutuşdurulur; hər yazıda necə hazırlandığı ayrıca qeyd olunur.
              Səhv görsəniz, <Link href="/contact" className="font-semibold text-ink underline underline-offset-4">bizə yazın</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
