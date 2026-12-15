import { pool, toId } from '@/lib/db';

export async function GET(req, { params }) {
  const { id } = await params;
  const user = toId(id) && (await pool.query('SELECT * FROM users WHERE id = $1', [toId(id)])).rows[0];
  return user ? Response.json(user) : Response.json({ error: 'not found' }, { status: 404 });
}
