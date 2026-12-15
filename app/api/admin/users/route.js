import { pool } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json((await pool.query('SELECT * FROM users ORDER BY id')).rows);
}
