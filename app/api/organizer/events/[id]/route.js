import { pool, toId } from '@/lib/db';
import { can, currentUser } from '@/lib/rbac';
import { eventFields, see } from '../fields';

export async function POST(req, { params }) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const me = await currentUser();
  if (!me) return isJson ? Response.json({ error: 'login required' }, { status: 401 }) : see(`/login?error=${encodeURIComponent('Silakan masuk dulu')}`);
  if (!can(me.role, 'event:update:own')) return isJson ? Response.json({ error: 'forbidden' }, { status: 403 }) : new Response('Akses ditolak', { status: 403 });

  const id = toId((await params).id);
  const f = eventFields(isJson ? await req.json() : Object.fromEntries(await req.formData()));
  if (f.error) return isJson ? Response.json({ error: f.error }, { status: 400 }) : see(`/organizer?error=${encodeURIComponent(f.error)}`);

  const { rowCount } = await pool.query(
    'UPDATE events SET title = $1, category = $2, city = $3, venue = $4, date = $5, price = $6, description = $7 WHERE id = $8',
    [f.title, f.category, f.city, f.venue, f.date, f.price, f.description, id]
  );
  if (!rowCount) return isJson ? Response.json({ error: 'not found' }, { status: 404 }) : see(`/organizer?error=${encodeURIComponent('Event tidak ditemukan')}`);
  return isJson ? Response.json({ ok: true, id }) : see('/organizer?ok=updated');
}
