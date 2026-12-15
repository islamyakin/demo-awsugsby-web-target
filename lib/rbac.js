import { cookies } from 'next/headers';
import { pool, toId } from './db.js';

export const ROLES = { admin: 'Admin', organizer: 'Penyelenggara', user: 'Pembeli' };

const USER_PERMS = ['event:browse', 'order:create', 'order:read:own', 'account:update'];
export const PERMISSIONS = {
  user: USER_PERMS,
  organizer: [...USER_PERMS, 'event:create', 'event:update:own', 'event:sales:own', 'tools:use'],
  admin: ['*'],
};

export function can(role, perm) {
  const perms = Object.hasOwn(PERMISSIONS, role) ? PERMISSIONS[role] : ['event:browse'];
  return perms.includes('*') || perms.includes(perm);
}

export async function currentUser() {
  const jar = await cookies();

  const id = toId(jar.get('user_id')?.value);
  if (!id) return null;
  const u = (await pool.query('SELECT id, username, full_name FROM users WHERE id = $1', [id])).rows[0];
  if (!u) return null;

  return { id: u.id, role: jar.get('role')?.value ?? null, username: u.username, full_name: u.full_name };
}
