/**
 * The rules every blog post has to meet, checked on the real posts.
 *
 * The ones that matter most are about trust rather than code: a draft never
 * reaches production, every post names official sources, and nothing on the
 * page can contradict its structured data.
 */
import { describe, expect, it } from 'vitest';
import { ALL_POSTS } from '@/content/blog';
import { formatPostDate, isVisible, readingMinutes, showDrafts, sortPosts, type Post } from './blog';
import { examContent } from './exam-content';

const PROD = { VERCEL_ENV: 'production' };
const PREVIEW = { VERCEL_ENV: 'preview' };

function post(over: Partial<Post> = {}): Post {
  return {
    slug: 'x', title: 'X', metaTitle: 'X', metaDescription: 'X', lede: 'X',
    status: 'published', published: '2026-01-01', updated: '2026-01-01',
    production: 'editorial', topics: [], body: [], sources: [{ label: 'S', url: 'https://example.org' }],
    ...over,
  };
}

describe('draft visibility', () => {
  it('hides drafts on a production deployment', () => {
    expect(showDrafts(PROD)).toBe(false);
    expect(isVisible(post({ status: 'draft' }), PROD)).toBe(false);
    expect(isVisible(post({ status: 'published' }), PROD)).toBe(true);
  });

  it('shows drafts on preview deployments and locally', () => {
    expect(isVisible(post({ status: 'draft' }), PREVIEW)).toBe(true);
    expect(isVisible(post({ status: 'draft' }), {})).toBe(true);
  });
});

describe('helpers', () => {
  it('sorts newest first', () => {
    const sorted = sortPosts([post({ slug: 'a', published: '2026-01-01' }), post({ slug: 'b', published: '2026-03-01' })]);
    expect(sorted.map((p) => p.slug)).toEqual(['b', 'a']);
  });

  it('formats dates in Azerbaijani', () => {
    expect(formatPostDate('2026-12-14')).toBe('14 dekabr 2026');
  });

  it('never reports under a minute of reading', () => {
    expect(readingMinutes(post())).toBe(1);
  });
});

describe.each(ALL_POSTS.map((p) => [p.slug, p] as const))('post %s', (_slug, p) => {
  it('has an English kebab-case slug', () => {
    expect(p.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it('cites at least one https source', () => {
    expect(p.sources.length).toBeGreaterThan(0);
    for (const s of p.sources) expect(s.url).toMatch(/^https:\/\//);
  });

  it('has real dates, updated on or after published', () => {
    expect(p.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(p.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(p.updated >= p.published).toBe(true);
  });

  it('keeps its meta description within what Google displays', () => {
    expect(p.metaDescription.length).toBeLessThanOrEqual(160);
  });

  it('only links to exam hubs and posts that exist', () => {
    for (const b of p.body) {
      if (b.kind === 'cta') expect(examContent(b.type)).toBeDefined();
      if (b.kind === 'related') expect(ALL_POSTS.some((q) => q.slug === b.slug)).toBe(true);
    }
  });

  it('has table rows as wide as their header', () => {
    for (const b of p.body) {
      if (b.kind === 'table') for (const row of b.rows) expect(row.length).toBe(b.head.length);
    }
  });
});

it('has unique slugs', () => {
  const slugs = ALL_POSTS.map((p) => p.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});
