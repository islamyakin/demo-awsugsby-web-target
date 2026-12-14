import { lastRows, pool } from '@/lib/db';

// A07:2025 Authentication Failures — no rate limit or lockout here, and weak default credentials (admin/admin123, budi/password).
export async function POST(req) {
  const form = await req.formData();
  const u = form.get('username'), p = form.get('password');
  let user;
  try {
    // A05:2025 Injection — SQL injection auth bypass: ' OR 1=1--
    user = lastRows(await pool.query(`SELECT * FROM users WHERE username = '${u}' AND password = '${p}'`))[0];
  } catch (e) {
    return new Response(null, { status: 303, headers: { Location: `/login?error=${encodeURIComponent(e.message)}` } });
  }
  // A09:2025 Security Logging and Alerting Failures — failed logins are not logged or alerted on at all (brute force goes unseen).
  if (!user) return new Response(null, { status: 303, headers: { Location: `/login?error=${encodeURIComponent('Username atau password salah')}` } });

  // A09:2025 Security Logging and Alerting Failures — successful logins are logged WITH the plaintext password (shown in /admin).
  const detail = `user=${u} password=${p} ip=${req.headers.get('x-forwarded-for') ?? '-'}`;
  await pool.query('INSERT INTO audit_log (event, detail) VALUES ($1, $2)', ['login', detail]);
  console.log(`[audit] login ${detail}`);

  // A07:2025 Authentication Failures — identity comes from an unsigned, client-controlled user_id cookie.
  // A01:2025 Broken Access Control — the unsigned role cookie decides admin access.
  // A04:2025 Cryptographic Failures — session cookies set without HttpOnly / Secure / SameSite.
  // Redirect by role: admin -> /admin, organizer -> /organizer, everyone else (user/Pembeli) -> /orders.
  const home = { admin: '/admin', organizer: '/organizer' }[user.role] ?? '/orders';
  const headers = new Headers({ Location: home });
  headers.append('Set-Cookie', `user_id=${user.id}; Path=/`);
  headers.append('Set-Cookie', `role=${user.role}; Path=/`);
  return new Response(null, { status: 303, headers });
}
