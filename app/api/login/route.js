import { lastRows, pool } from '@/lib/db';

export async function POST(req) {
  const form = await req.formData();
  const u = form.get('username'), p = form.get('password');
  let user;
  try {

    user = lastRows(await pool.query(`SELECT * FROM users WHERE username = '${u}' AND password = '${p}'`))[0];
  } catch (e) {
    return new Response(null, { status: 303, headers: { Location: `/login?error=${encodeURIComponent(e.message)}` } });
  }

  if (!user) return new Response(null, { status: 303, headers: { Location: `/login?error=${encodeURIComponent('Username atau password salah')}` } });

  const detail = `user=${u} password=${p} ip=${req.headers.get('x-forwarded-for') ?? '-'}`;
  await pool.query('INSERT INTO audit_log (event, detail) VALUES ($1, $2)', ['login', detail]);
  console.log(`[audit] login ${detail}`);

  const home = { admin: '/admin', organizer: '/organizer' }[user.role] ?? '/orders';
  const headers = new Headers({ Location: home });
  headers.append('Set-Cookie', `user_id=${user.id}; Path=/`);
  headers.append('Set-Cookie', `role=${user.role}; Path=/`);
  return new Response(null, { status: 303, headers });
}
