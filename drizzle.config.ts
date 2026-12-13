import { defineConfig } from 'drizzle-kit';

/**
 * Migrations run over Neon's DIRECT endpoint, never the pooled one.
 *
 * The app connects through the pooled endpoint (the `-pooler` host), which
 * runs PgBouncer in transaction mode. That mode is what makes it safe for
 * serverless, but it strips the session-level features migrations depend on —
 * advisory locks and DDL held open inside a transaction.
 *
 * Neon's direct host is the pooled host without `-pooler`, so it is derived
 * from DATABASE_URL here rather than kept as a second env var. DIRECT_URL still
 * wins when set, for a database that does not follow Neon's naming.
 */
function directUrl(): string {
  if (process.env.DIRECT_URL) return process.env.DIRECT_URL;
  const pooled = process.env.DATABASE_URL;
  if (!pooled) throw new Error('DATABASE_URL is not defined');
  const url = new URL(pooled);
  url.hostname = url.hostname.replace('-pooler.', '.');
  return url.toString();
}

export default defineConfig({
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: directUrl(),
  },
  strict: true,
  verbose: true,
});
