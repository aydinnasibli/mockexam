# Exam content

Every exam on testcentre.az is authored here and pushed to Vercel Blob (media)
and Postgres (exam + questions) with one command.

```
content/exams/
  ielts-academic-1/
    exam.json          ← committed
    media/part1.mp3    ← NOT committed (gitignored), uploaded to Blob
    media/map.png
```

## Workflow

1. Copy `_example/` to a new folder. The folder name **is** the exam id
   (lowercase letters, digits and `-`) and must equal `examId` in `exam.json`.
2. Write `exam.json`. It uses the same format as the admin JSON import.
   Put media files next to it and reference them by relative path in a
   question's `audioUrl` or `imageUrl`, e.g. `"audioUrl": "media/part1.mp3"`.
3. Check it without touching anything:
   `npm run exams:push -- ielts-academic-1 --dry-run`
4. Push it: `npm run exams:push -- ielts-academic-1`
   (or `npm run exams:push` for every folder).

New exams start hidden. Set `"isActive": true` when one is ready to go live,
and push again. Every active exam is free for any signed-in user.

## What a push does

- Uploads each referenced media file to Blob as
  `exams/<examId>/<content-hash>-<name>`. Unchanged files are skipped, and a
  changed file gets a new URL, so CDN caches never serve old audio.
- Validates and upserts the exam through the same code as the admin import.
  Re-pushing updates the exam in place and keeps question ids stable, so
  students' past results stay linked. Questions removed from `exam.json` are
  removed from the exam.
- Writes to whatever `DATABASE_URL` in `.env.local` points at; the script
  prints the host first. Needs `BLOB_READ_WRITE_TOKEN` in `.env.local` too
  (Vercel → Storage → your Blob store → `.env.local` tab).

Live exam pages refresh within an hour. Press "Resync totals" in /admin to
refresh them immediately.

## Question fields

| type      | fields |
|-----------|--------|
| `mcq`     | `stem`, `options` (≤10), `correctIndex` |
| `open`    | `stem`, `openAnswers` (accepted answers) |
| `matching`| `stem`, `options`, `matchItems`, `correctMatching` |
| `writing` | `stem`, `writingTaskType` (`task1`/`task2`/…), `minWords`, `maxWords`, `rubric` |

Shared: `moduleIndex` (0-based), `order` (0-based within the module),
`blockId` (questions with the same id share one screen in a `block` module),
`passage`, `audioUrl`, `imageUrl`, `explanation`.
