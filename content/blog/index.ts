/*
 * Every blog post, in one list. A new post is a file in this folder plus one
 * line here. Status, dates and sources live in the post itself; see
 * `lib/domain/blog.ts` for what each field means and why drafts never reach
 * production.
 */
import type { Post } from '@/lib/domain/blog';
import englishLevels from './english-levels-a1-c2';
import ieltsBandScore from './ielts-band-score';

export const ALL_POSTS: readonly Post[] = [englishLevels, ieltsBandScore];
