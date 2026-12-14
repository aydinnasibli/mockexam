// Client-safe: no database imports. Read by the blog routes, the sitemap,
// llms.txt, the navigation and the exam hubs.

import type { ExamType } from './exam-types';

/**
 * One block of an article body.
 *
 * Articles are typed data rather than markdown or HTML, the same way the exam
 * hubs' copy lives in `exam-content.ts`: no parser dependency, no HTML to
 * sanitise, and a table or a call to action is a shape the renderer controls
 * instead of whatever a markdown dialect happens to produce.
 */
export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'ul'; items: readonly string[] }
  | { kind: 'ol'; items: readonly string[] }
  | {
      kind: 'table';
      caption: string;
      head: readonly string[];
      rows: ReadonlyArray<readonly string[]>;
      /** A line under the table: where the numbers come from, what they are not. */
      note?: string;
    }
  | { kind: 'note'; text: string }
  /** A link to an exam hub, rendered as a call to action. */
  | { kind: 'cta'; type: ExamType; text: string; label: string }
  /** A link to another post, by slug. Rendered only if that post is visible. */
  | { kind: 'related'; slug: string; text: string };

export interface Source {
  label: string;
  url: string;
}

/**
 * How an article was produced, stated on the page.
 *
 * Google's guidance asks publishers to make the use of automation "self-evident
 * to visitors" and to show WHO made a page and HOW
 * (developers.google.com/search/docs/fundamentals/creating-helpful-content).
 * Every article states one of these, so the claim can never be left out.
 */
export type Production =
  /** Drafted with AI, checked against `sources` and reviewed by the editors. */
  | 'ai-assisted'
  /** Written by the editors without AI drafting. */
  | 'editorial';

export interface Post {
  /** URL segment: `/blog/<slug>`. English and kebab-case, like every other route. */
  slug: string;
  /** Visible h1. */
  title: string;
  /** Bare <title>; the root layout appends " — Testcentre". */
  metaTitle: string;
  metaDescription: string;
  /** The opening paragraph, shown under the title and on the index. */
  lede: string;
  /**
   * `draft` posts are visible in development and on preview deployments, and
   * nowhere in production: not routed, not listed, not in the sitemap. A post
   * becomes `published` only after a person has checked it against its
   * sources — Google's guidance on AI-generated content says to "manually
   * factcheck and review all AI-generated content ... before publishing".
   */
  status: 'draft' | 'published';
  /** ISO date (YYYY-MM-DD) the post first went live. */
  published: string;
  /** ISO date of the last change to what the post says. */
  updated: string;
  production: Production;
  /** Exam types this post is about: its hubs link to it, and it links back. */
  topics: readonly ExamType[];
  body: readonly Block[];
  /** Rendered as <details> AND emitted as FAQPage JSON-LD, so it must be visible. */
  faq?: ReadonlyArray<{ q: string; a: string }>;
  /** Official sources every factual claim was checked against. Required. */
  sources: readonly Source[];
}

/** The byline. An organisation, not a person: see the blog index for why. */
export const BLOG_AUTHOR = 'Testcentre redaksiyası';

/**
 * Whether drafts may be shown.
 *
 * True everywhere except a production deployment. `VERCEL_ENV` rather than
 * `NODE_ENV`: preview deployments are production builds, and they are where a
 * draft gets read before it is approved.
 */
export function showDrafts(env: Record<string, string | undefined> = process.env): boolean {
  return env.VERCEL_ENV !== 'production';
}

export function isVisible(post: Post, env?: Record<string, string | undefined>): boolean {
  return post.status === 'published' || showDrafts(env);
}

/** Newest first, by first publication date, then by title for a stable order. */
export function sortPosts(posts: readonly Post[]): Post[] {
  return [...posts].sort((a, b) =>
    a.published === b.published ? a.title.localeCompare(b.title, 'az') : a.published < b.published ? 1 : -1,
  );
}

/** `2026-12-14` → `14 dekabr 2026`. Fixed month names: no locale data on the server. */
const MONTHS = [
  'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun',
  'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr',
];

export function formatPostDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Rough reading time at 200 words a minute, never under one minute. */
export function readingMinutes(post: Pick<Post, 'lede' | 'body' | 'faq'>): number {
  const words = [
    post.lede,
    ...post.body.flatMap((b) => {
      switch (b.kind) {
        case 'ul':
        case 'ol':
          return [...b.items];
        case 'table':
          return [b.caption, ...b.head, ...b.rows.flat(), b.note ?? ''];
        case 'cta':
        case 'related':
          return [b.text];
        default:
          return [b.text];
      }
    }),
    ...(post.faq ?? []).flatMap((f) => [f.q, f.a]),
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
