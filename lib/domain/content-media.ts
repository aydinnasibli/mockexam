/**
 * Local media references in an authored exam bundle (`content/exams/<id>/exam.json`).
 *
 * Authors write a question's `audioUrl` / `imageUrl` as a path relative to the
 * exam's folder (`media/part1.mp3`). The push script uploads each referenced
 * file to Vercel Blob and swaps the path for the Blob URL before the bundle
 * reaches the importer, which only accepts Blob or same-origin URLs.
 *
 * Pure: no I/O, so it is unit-tested without a filesystem or network.
 */

export const MEDIA_FIELDS = ['audioUrl', 'imageUrl'] as const;
export type MediaField = (typeof MEDIA_FIELDS)[number];

/**
 * True for a value that names a file in the exam folder.
 *
 * Not local: empty values, absolute URLs (`https://…`, `//…`, any `scheme:`)
 * and site paths starting with `/`, which the importer already accepts as-is.
 */
export function isLocalMediaRef(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const v = value.trim();
  if (!v) return false;
  if (v.startsWith('/')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return false;
  return true;
}

/**
 * Normalise a local reference to a folder-relative POSIX path, or `null` when
 * it tries to leave the exam folder (`../other/x.mp3`).
 */
export function normaliseLocalRef(ref: string): string | null {
  const parts: string[] = [];
  for (const seg of ref.trim().replace(/\\/g, '/').split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') return null;
    parts.push(seg);
  }
  return parts.length > 0 ? parts.join('/') : null;
}

interface QuestionLike { [key: string]: unknown }

function questionsOf(bundle: unknown): QuestionLike[] {
  if (!bundle || typeof bundle !== 'object') return [];
  const qs = (bundle as { questions?: unknown }).questions;
  return Array.isArray(qs) ? qs.filter((q): q is QuestionLike => !!q && typeof q === 'object') : [];
}

/** Every distinct local media reference in the bundle, normalised, in first-seen order. */
export function collectLocalMediaRefs(bundle: unknown): { refs: string[]; invalid: string[] } {
  const refs = new Set<string>();
  const invalid: string[] = [];
  for (const q of questionsOf(bundle)) {
    for (const field of MEDIA_FIELDS) {
      const value = q[field];
      if (!isLocalMediaRef(value)) continue;
      const norm = normaliseLocalRef(value);
      if (norm) refs.add(norm);
      else invalid.push(value);
    }
  }
  return { refs: [...refs], invalid };
}

/**
 * A copy of the bundle with each local reference replaced by its uploaded URL.
 *
 * Throws if a reference has no URL in `urls`: a bundle must never reach the
 * database still pointing at a file on the author's disk.
 */
export function rewriteLocalMediaRefs<T>(bundle: T, urls: ReadonlyMap<string, string>): T {
  const copy = structuredClone(bundle);
  for (const q of questionsOf(copy)) {
    for (const field of MEDIA_FIELDS) {
      const value = q[field];
      if (!isLocalMediaRef(value)) continue;
      const norm = normaliseLocalRef(value);
      const url = norm ? urls.get(norm) : undefined;
      if (!url) throw new Error(`No uploaded URL for media "${value}"`);
      q[field] = url;
    }
  }
  return copy;
}

/**
 * The Blob pathname for a media file: namespaced by exam, prefixed by a hash
 * of the file's bytes.
 *
 * Content-addressed so a re-push of an unchanged file is a no-op, and a
 * CHANGED file gets a new URL. Overwriting in place would leave the old bytes
 * in Blob's CDN cache (a month by default), and the listening module's
 * play-once claim is keyed on the URL, so a new recording must be a new URL.
 */
export function blobPathnameFor(examId: string, ref: string, sha256Hex: string): string {
  const base = ref.split('/').pop() ?? ref;
  const safe = base.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  return `exams/${examId}/${sha256Hex.slice(0, 16)}-${safe}`;
}
