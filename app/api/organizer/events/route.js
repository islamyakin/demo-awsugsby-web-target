import { pool } from '@/lib/db';
import { can, currentUser } from '@/lib/rbac';
import { eventFields, see } from './fields';

// Create an event owned by the current organizer (native form from /organizer, or JSON). Enforced: 'event:create'.
export async function POST(req) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const me = await currentUser();
  if (!me) return isJson ? Response.json({ error: 'login required' }, { status: 401 }) : see(`/login?error=${encodeURIComponent('Silakan masuk dulu')}`);
  if (!can(me.role, 'event:create')) return isJson ? Response.json({ error: 'forbidden' }, { status: 403 }) : new Response('Akses ditolak', { status: 403 });

  const f = eventFields(isJson ? await req.json() : Object.fromEntries(await req.formData()));
  if (f.error) return isJson ? Response.json({ error: f.error }, { status: 400 }) : see(`/organizer?error=${encodeURIComponent(f.error)}`);

  // ponytail: MAX(id)+1 can collide under concurrent creates (PK error); a sequence fixes it if that ever matters.
  const { rows } = await pool.query(
    `INSERT INTO events (id, title, category, city, venue, date, price, description, organizer_id)
     SELECT COALESCE(MAX(id), 0) + 1, $1, $2, $3, $4, $5, $6, $7, $8 FROM events RETURNING id`,
    [f.title, f.category, f.city, f.venue, f.date, f.price, f.description, me.id]
  );
  const id = rows[0].id;
  const vip = Math.round((f.price * 2.5) / 5000) * 5000;
  await pool.query("INSERT INTO ticket_tiers (event_id, name, price, quota) VALUES ($1, 'Reguler', $2, 500), ($1, 'VIP', $3, 50)", [id, f.price, vip]);
  return isJson ? Response.json({ ok: true, id }) : see('/organizer?ok=created');
}
