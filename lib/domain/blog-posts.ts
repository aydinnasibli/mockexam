// The posts the CURRENT deployment may show. Separate from `blog.ts` so that
// file stays pure (types and helpers, testable with any list of posts).

import { ALL_POSTS } from '@/content/blog';
import { isVisible, sortPosts, type Post } from './blog';

/** Visible posts, newest first. Drafts are included only off production. */
export function visiblePosts(): Post[] {
  return sortPosts(ALL_POSTS.filter((post) => isVisible(post)));
}

export function visiblePost(slug: string): Post | undefined {
  return visiblePosts().find((post) => post.slug === slug);
}

/** Visible posts about an exam type, for that type's hub. */
export function postsForType(type: string): Post[] {
  return visiblePosts().filter((post) => (post.topics as readonly string[]).includes(type));
}
