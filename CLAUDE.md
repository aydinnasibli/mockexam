# Test Centre (testcentre.az)

Online mock-exam platform for students in Azerbaijan: timed papers in the real format (IELTS, TOEFL, SAT, General English, a level test), with results and explanations.

- Stack: Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript 6, Drizzle on Neon Postgres, Clerk 7, Vitest 4, Node 24. Hosted on Vercel.
- UI copy is Azerbaijani (`lang="az"`); code and routes are in English.
- Commands: `npm run dev`, `build`, `lint`, `typecheck`, `test`. `npm run verify` = typecheck + lint + test (CI also builds). Tests need no real database (integration tests run PGlite).
- DB: schema in `lib/db/schema.ts`, migrations in `drizzle/` (`npm run db:generate`, `db:migrate`). `db:*`, `exams:push` and `scripts/` write to whatever `.env.local` points at.
- Layers in `lib/`: `domain/` pure rules, `db/` data access, `actions/` server actions, `infra/` I/O, `shared/` client-safe, `payments/` Epoint. UI is in `app/` and `components/`.
- Content: exams in `content/exams/<id>/exam.json` (see its README; media is gitignored), blog in `content/blog/`, exam-type page copy in `lib/domain/exam-content.ts`.
- Auth: `proxy.ts` only resolves the Clerk session and protects nothing. Each page, route and action checks for itself; admin uses `requireAdminPage` / `requireAdminAction` (`lib/infra/admin.ts`).
- Exams can be taken as a guest (`lib/infra/candidate.ts`), so exam flows use `currentCandidate()`, not just `auth()`. Every access check goes through `hasExamAccess` (`lib/db/entitlements.ts`).
- Everything is free: `PAYMENTS_ENABLED = false` in `lib/shared/payments.ts`. Checkout and Epoint code is parked, not dead; don't delete it.
- Exam types live in `lib/domain/exam-types.ts`. `HIDDEN_EXAM_TYPES` (DİM, masters, driving, GRE) stay off every public page.
- Scores are computed server-side from the question bank, never from the submitted payload (`lib/domain/grading.ts`).
- Layout: page width is the `shell` utility (`app/globals.css`, 80rem). The wide margins at 1920+ are deliberate.
- `next.config.ts` holds the CSP (add any new external host there) and must use relative imports, not the path alias.
- Env vars (documented in `.env.example`): `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SIGNING_SECRET`, `EPOINT_PUBLIC_KEY`, `EPOINT_PRIVATE_KEY`, `BLOB_READ_WRITE_TOKEN`, `OPENAI_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `RESEND_API_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `POSTHOG_PERSONAL_API_KEY`, `POSTHOG_PROJECT_ID`, `CRON_SECRET`, `INDEXNOW_KEY`.
- `README.md` is partly out of date (it still describes paid packages and Framer Motion); trust the code.
@AGENTS.md
