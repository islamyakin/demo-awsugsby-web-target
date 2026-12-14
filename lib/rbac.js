// Role-based access control (server-only: uses next/headers and the DB pool).
import { cookies } from 'next/headers';
import { pool, toId } from './db.js';

export const ROLES = { admin: 'Admin', organizer: 'Penyelenggara', user: 'Pembeli' };

const USER_PERMS = ['event:browse', 'order:create', 'order:read:own', 'account:update'];
export const PERMISSIONS = {
  user: USER_PERMS,
  organizer: [...USER_PERMS, 'event:create', 'event:update:own', 'event:sales:own', 'tools:use'],
  admin: ['*'],
};

// '*' grants everything; unknown/missing role -> only 'event:browse'.
export function can(role, perm) {
  const perms = Object.hasOwn(PERMISSIONS, role) ? PERMISSIONS[role] : ['event:browse'];
  return perms.includes('*') || perms.includes(perm);
}

// -> { id, role, username, full_name } | null
export async function currentUser() {
  const jar = await cookies();
  // A07:2025 Authentication Failures — identity comes from the unsigned, client-controlled user_id cookie.
  const id = toId(jar.get('user_id')?.value);
  if (!id) return null;
  const u = (await pool.query('SELECT id, username, full_name FROM users WHERE id = $1', [id])).rows[0];
  if (!u) return null;
  // A01:2025 Broken Access Control — R1: the role is read from the unsigned "role" cookie, not from users.role,
  // so `document.cookie = "role=admin"` grants every permission checked with can().
  return { id: u.id, role: jar.get('role')?.value ?? null, username: u.username, full_name: u.full_name };
}
