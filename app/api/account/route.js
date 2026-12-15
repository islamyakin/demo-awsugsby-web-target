import { pool } from '@/lib/db';
import { can, currentUser } from '@/lib/rbac';

const see = (path) => new Response(null, { status: 303, headers: { Location: path } });

export async function POST(req) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const me = await currentUser();
  if (!me) return isJson ? Response.json({ error: 'login required' }, { status: 401 }) : see(`/login?error=${encodeURIComponent('Silakan masuk dulu')}`);
  if (!can(me.role, 'account:update')) return isJson ? Response.json({ error: 'forbidden' }, { status: 403 }) : see(`/account?error=${encodeURIComponent('Akses ditolak')}`);

  const body = (isJson ? await req.json() : Object.fromEntries(await req.formData())) ?? {};

  const cols = (await pool.query('SELECT * FROM users WHERE false')).fields.map((f) => f.name);
  const keys = Object.keys(body).filter((k) => k !== 'id' && cols.includes(k));
  if (keys.length) {
    await pool.query(
      `UPDATE users SET ${keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ')} WHERE id = $${keys.length + 1}`,
      [...keys.map((k) => (body[k] == null ? null : String(body[k]))), me.id]
    );
  }
  return isJson ? Response.json({ ok: true, updated: keys }) : see('/account?ok=1');
}
