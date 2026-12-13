/**
 * Push authored exams from `content/exams/` to Vercel Blob and Postgres.
 *
 *   npm run exams:push                      # every folder in content/exams
 *   npm run exams:push -- ielts-academic-1  # just these exam ids
 *   npm run exams:push -- --dry-run         # validate only: no uploads, no writes
 *
 * Each exam is a folder `content/exams/<examId>/` holding `exam.json` (the
 * same format as the admin JSON import) plus any media it references. A
 * question's `audioUrl` / `imageUrl` may be a path relative to that folder,
 * e.g. `media/part1.mp3`; the file is uploaded to Blob under a content-hashed
 * name and the path is replaced by its public URL before the exam is written.
 *
 * The database write goes through `writeExamImport`, the same validator and
 * transactional upsert the admin import uses. Re-pushing an exam updates it
 * in place and keeps question ids stable, so filed results stay linked.
 *
 * Needs DATABASE_URL and BLOB_READ_WRITE_TOKEN (read from .env.local). The
 * live site's cached exam pages refresh within an hour; "Resync totals" in
 * /admin refreshes them immediately.
 */
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { BlobNotFoundError, head, put } from '@vercel/blob';
import {
  blobPathnameFor,
  collectLocalMediaRefs,
  rewriteLocalMediaRefs,
} from '@/lib/domain/content-media';
import { writeExamImport } from '@/lib/db/import-exam';

const CONTENT_DIR = path.resolve(process.cwd(), 'content/exams');
/** Above this, upload in parts: long listening recordings run to tens of MB. */
const MULTIPART_BYTES = 8 * 1024 * 1024;

interface Options { dryRun: boolean; ids: string[] }

function parseArgs(argv: string[]): Options {
  const ids: string[] = [];
  let dryRun = false;
  for (const a of argv) {
    if (a === '--dry-run') dryRun = true;
    else if (a.startsWith('-')) throw new Error(`Unknown flag ${a}`);
    else ids.push(a);
  }
  return { dryRun, ids };
}

async function examFolders(ids: string[]): Promise<string[]> {
  if (ids.length > 0) return ids;
  const entries = await readdir(CONTENT_DIR, { withFileTypes: true });
  return entries
    .filter(e => e.isDirectory() && !e.name.startsWith('_') && !e.name.startsWith('.'))
    .map(e => e.name)
    .sort();
}

/** Upload one file unless Blob already holds these exact bytes. Returns its URL. */
async function uploadMedia(examId: string, ref: string, file: string, dryRun: boolean): Promise<string> {
  const bytes = await readFile(file);
  const sha = createHash('sha256').update(bytes).digest('hex');
  const pathname = blobPathnameFor(examId, ref, sha);

  if (dryRun) return `https://dry-run.public.blob.vercel-storage.com/${pathname}`;

  try {
    const existing = await head(pathname);
    console.log(`    = ${ref} (unchanged)`);
    return existing.url;
  } catch (err) {
    if (!(err instanceof BlobNotFoundError)) throw err;
  }

  const blob = await put(pathname, bytes, {
    access: 'public',
    addRandomSuffix: false,
    // The name carries the content hash, so the bytes behind a URL never change.
    cacheControlMaxAge: 365 * 24 * 60 * 60,
    multipart: bytes.byteLength > MULTIPART_BYTES,
  });
  console.log(`    ↑ ${ref} (${(bytes.byteLength / 1024 / 1024).toFixed(1)} MB)`);
  return blob.url;
}

async function pushExam(folder: string, dryRun: boolean): Promise<void> {
  const dir = path.join(CONTENT_DIR, folder);
  const jsonPath = path.join(dir, 'exam.json');
  const bundle: unknown = JSON.parse(await readFile(jsonPath, 'utf8'));

  const examId = (bundle as { examId?: unknown })?.examId;
  if (examId !== folder) {
    throw new Error(`examId in exam.json ("${String(examId)}") must match its folder name ("${folder}")`);
  }

  const { refs, invalid } = collectLocalMediaRefs(bundle);
  if (invalid.length > 0) {
    throw new Error(`media paths must stay inside the exam folder: ${invalid.join(', ')}`);
  }

  // Check every file exists before uploading any, so a typo fails fast.
  const missing: string[] = [];
  for (const ref of refs) {
    const s = await stat(path.join(dir, ref)).catch(() => null);
    if (!s?.isFile()) missing.push(ref);
  }
  if (missing.length > 0) throw new Error(`missing media files: ${missing.join(', ')}`);

  const urls = new Map<string, string>();
  for (const ref of refs) {
    urls.set(ref, await uploadMedia(folder, ref, path.join(dir, ref), dryRun));
  }

  const result = await writeExamImport(rewriteLocalMediaRefs(bundle, urls), { dryRun });
  if (!result.ok) throw new Error(result.error);
}

async function main(): Promise<void> {
  const { dryRun, ids } = parseArgs(process.argv.slice(2));

  if (!dryRun && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not set (add it to .env.local)');
  }

  const dbHost = (() => {
    try { return new URL(process.env.DATABASE_URL ?? '').host; } catch { return '(unset)'; }
  })();
  console.log(dryRun ? 'Dry run: validating only.' : `Pushing to database ${dbHost}`);

  const folders = await examFolders(ids);
  if (folders.length === 0) {
    console.log(`No exam folders in ${path.relative(process.cwd(), CONTENT_DIR)}.`);
    return;
  }

  let failed = 0;
  for (const folder of folders) {
    console.log(`• ${folder}`);
    try {
      await pushExam(folder, dryRun);
      console.log(dryRun ? '  ✓ valid' : '  ✓ pushed');
    } catch (err) {
      failed++;
      console.error(`  ✗ ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  console.log(`\n${folders.length - failed}/${folders.length} ${dryRun ? 'valid' : 'pushed'}.`);
  if (!dryRun && failed < folders.length) {
    console.log('Live exam pages refresh within an hour; "Resync totals" in /admin refreshes them now.');
  }
  if (failed > 0) process.exitCode = 1;
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
