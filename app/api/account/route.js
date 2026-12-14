import { pool } from '@/lib/db';
import { can, currentUser } from '@/lib/rbac';

const see = (path) => new Response(null, { status: 303, headers: { Location: path } });

// Profile update: native form from /account (full_name, email) or JSON.
export async function POST(req) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const me = await currentUser();
  if (!me) return isJson ? Response.json({ error: 'login required' }, { status: 401 }) : see(`/login?error=${encodeURIComponent('Silakan masuk dulu')}`);
  if (!can(me.role, 'account:update')) return isJson ? Response.json({ error: 'forbidden' }, { status: 403 }) : see(`/account?error=${encodeURIComponent('Akses ditolak')}`);

  const body = (isJson ? await req.json() : Object.fromEntries(await req.formData())) ?? {};
  // A01:2025 Broken Access Control — R2 mass assignment / vertical privilege escalation: EVERY submitted field that
  // names a users column is written (role, api_key, password, username...), not just the full_name/email the form shows.
  // POST role=admin, then log in again -> admin. Only id is excluded.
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
