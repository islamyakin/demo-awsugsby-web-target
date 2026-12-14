import { db } from '@/lib/db';

// A01 IDOR: no auth check, returns the full row including password and api_key.
export async function GET(req, { params }) {
  const { id } = await params;
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  return user ? Response.json(user) : Response.json({ error: 'not found' }, { status: 404 });
}
