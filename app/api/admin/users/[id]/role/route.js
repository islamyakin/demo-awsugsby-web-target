import { pool, toId } from '@/lib/db';
import { ROLES, can, currentUser } from '@/lib/rbac';

const see = (path) => new Response(null, { status: 303, headers: { Location: path } });

// Change a user's role (native form from /admin with field "role", or JSON). Enforced: 'user:manage' (admin only).
// A01:2025 Broken Access Control — R1 still applies: can() trusts the unsigned role cookie, so a forged role=admin passes.
export async function POST(req, { params }) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const me = await currentUser();
  if (!can(me?.role, 'user:manage')) return isJson ? Response.json({ error: 'forbidden' }, { status: 403 }) : new Response('Akses ditolak', { status: 403 });

  const id = toId((await params).id);
  const role = String((isJson ? await req.json() : Object.fromEntries(await req.formData())).role ?? '');
  if (!Object.hasOwn(ROLES, role)) return isJson ? Response.json({ error: 'invalid role' }, { status: 400 }) : see(`/admin?error=${encodeURIComponent('Peran tidak dikenal')}`);
  const { rowCount } = await pool.query('UPDATE users SET role = $1 WHERE id = $2', [role, id]);
  if (!rowCount) return isJson ? Response.json({ error: 'not found' }, { status: 404 }) : see(`/admin?error=${encodeURIComponent('Pengguna tidak ditemukan')}`);
  return isJson ? Response.json({ ok: true, id, role }) : see('/admin?ok=role');
}
