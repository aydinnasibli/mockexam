import Link from "next/link";
import { CONTENT_TYPES, EXAM_CONTENT, typePath } from '@/lib/domain/exam-content';
import { visiblePosts } from '@/lib/domain/blog-posts';
import { LOGO_PATH, LOGO_VIEWBOX, logoWidth } from '@/lib/shared/brand';
import SignedInOnly from './SignedInOnly';

const CONTACT_EMAIL = 'info@testcentre.az';

/*
 * The exam-type column is DERIVED, not typed out.
 *
 * These hub pages are the site's search entry points. A footer link on every
 * public page is the cheapest permanent crawl path there is, and building it
 * from `EXAM_CONTENT` means a new hub appears here the moment its record is
 * written, without anyone remembering to come back to this file.
 */
const EXAM_LINKS = CONTENT_TYPES.map((type) => ({
  label: EXAM_CONTENT[type]!.shortLabel,
  href: typePath(type),
}));

interface FooterLink {
  label: string;
  href: string;
  /** Rendered only once Clerk reports a signed-in session. See the Platforma column. */
  signedInOnly?: true;
}

/*
 * Only links to pages that exist. The old "Qiymətlər", "Karyera" and "Blog"
 * placeholders are gone: the site is free, and an unlinked grey label reads
 * as an unfinished page.
 */
const COLUMNS: Array<{ id: string; title: string; links: FooterLink[] }> = [
  { id: "exams", title: "İmtahanlar", links: EXAM_LINKS },
  {
    id: "platform",
    title: "Platforma",
    links: [
      { label: "Sınaqlar", href: "/exams" },
      { label: "Səviyyə testi", href: "/level-test" },
      /*
       * Account pages, for a signed-in visitor only. To anyone else both links
       * are a detour through Clerk's sign-in, and to a crawler two links on
       * every page into paths robots.txt disallows. `SignedInOnly` decides in
       * the browser once Clerk has resolved, so neither link is in the
       * prerendered HTML (it is not Clerk's `<Show>`, which would make every
       * page dynamic).
       */
      { label: "Kabinet", href: "/dashboard", signedInOnly: true },
      { label: "Analitika", href: "/dashboard/analytics", signedInOnly: true },
    ],
  },
  {
    id: "company",
    title: "Şirkət",
    links: [
      { label: "Haqqımızda", href: "/about" },
      { label: "Əlaqə", href: "/contact" },
    ],
  },
  {
    id: "legal",
    title: "Hüquqi",
    links: [
      { label: "İstifadə şərtləri", href: "/legal/terms" },
      { label: "Məxfilik", href: "/legal/privacy" },
      { label: "Cookie", href: "/legal/cookies" },
    ],
  },
];

/**
 * The site footer.
 *
 * One 12-column grid on desktop: the brand block (mark, one line on what the
 * site is, the contact address) takes four columns, and the four link columns
 * take two each, so every heading sits on the same line and every column
 * starts on a grid line. Tablet: brand on its own row, links in four columns.
 * Phone: links in two.
 */
export default function Footer() {
  // The blog joins the company column once it has something to show; with
  // nothing visible /blog is a 404, and a footer link to it would be one too.
  const columns = visiblePosts().length > 0
    ? COLUMNS.map((c) => (c.id === 'company' ? { ...c, links: [...c.links, { label: 'Bloq', href: '/blog' }] } : c))
    : COLUMNS;
  return (
    <footer className="w-full border-t border-rule bg-surface-2">
      <div className="shell">
        <div className="grid gap-x-8 gap-y-12 pt-14 pb-12 md:grid-cols-4 lg:grid-cols-12 lg:pt-16">

          {/* Brand block */}
          <div className="flex flex-col items-start gap-5 md:col-span-4 lg:col-span-4 lg:pr-8">
            <Link href="/" className="-my-2 flex items-center gap-2 py-2" aria-label="Testcentre, ana səhifə">
              <svg viewBox={LOGO_VIEWBOX} width={logoWidth(24)} height={24} fill="currentColor" aria-hidden className="shrink-0 text-ink">
                <path fillRule="evenodd" d={LOGO_PATH} />
              </svg>
              <span className="font-display text-2xl leading-none font-medium tracking-tight text-ink">
                Test<span className="font-light text-ink/65">centre</span>
              </span>
            </Link>
            <p className="m-0 max-w-[36ch] text-base leading-[1.6] text-ink-soft">
              Beynəlxalq imtahanlara real formatda, pulsuz onlayn sınaqlar.
            </p>
            <div className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-ink-soft">Əlaqə</span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="-my-2 inline-flex min-h-11 items-center text-[17px] font-semibold text-ink underline decoration-rule-strong underline-offset-4 transition-colors duration-150 hover:decoration-ink"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:col-span-4 md:grid-cols-4 lg:col-span-8">
            {columns.map((column) => {
              const headingId = `footer-${column.id}`;
              return (
                <div key={column.id}>
                  <p id={headingId} className="m-0 mb-4 text-[13px] font-semibold text-ink">
                    {column.title}
                  </p>
                  {/* `role="list"`: preflight strips the list style, and Safari
                      drops an unstyled list's semantics unless the role is set. */}
                  <ul role="list" aria-labelledby={headingId} className="flex flex-col">
                    {column.links.map((link) => {
                      const item = (
                        <li key={link.label}>
                          <Link
                            href={link.href}
                            className="flex min-h-10 items-center text-[15px] text-ink-soft transition-colors duration-150 hover:text-ink"
                          >
                            {link.label}
                          </Link>
                        </li>
                      );
                      return link.signedInOnly ? (
                        <SignedInOnly key={link.label}>{item}</SignedInOnly>
                      ) : (
                        item
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        {/* Baseline */}
        <div className="flex flex-col gap-1 border-t border-rule py-5 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Testcentre, Bakı</span>
          <span>
            Hazırladı:{' '}
            <a
              href="https://www.xdigital.az/website"
              className="inline-flex min-h-11 items-center text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink sm:min-h-0"
            >
              xdigital
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
