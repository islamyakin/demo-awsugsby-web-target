import pg from 'pg';

// DATE -> 'YYYY-MM-DD' string (no timezone shift), INT8/COUNT(*) -> Number.
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(20, Number);

// One pool per process (survives dev hot reloads). DATABASE_URL points at local Postgres or RDS.
// A04:2025 Cryptographic Failures — the users table (see scripts/seed.mjs) stores passwords and api_key in plaintext.
export const pool = (globalThis.__pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL }));

// Simple-protocol queries with stacked statements return an array of results: use the last one.
export const lastRows = (res) => [res].flat().at(-1)?.rows ?? [];

// Positive int4 id or null, so junk ids (/events/abc) become "not found" instead of a Postgres error.
export const toId = (v) => (/^\d{1,9}$/.test(String(v)) ? Number(v) : null);
