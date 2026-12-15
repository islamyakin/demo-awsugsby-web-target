import pg from 'pg';

pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(20, Number);

export const pool = (globalThis.__pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL }));

export const lastRows = (res) => [res].flat().at(-1)?.rows ?? [];

export const toId = (v) => (/^\d{1,9}$/.test(String(v)) ? Number(v) : null);
