import { db } from '@/lib/db';

export async function POST(req) {
  const form = await req.formData();
  const u = form.get('username'), p = form.get('password');
  let user;
  try {
    // A03 SQLi auth bypass: ' OR 1=1--   (A07: no rate limit, weak default creds)
    user = db.prepare(`SELECT * FROM users WHERE username = '${u}' AND password = '${p}'`).get();
  } catch (e) {
    return Response.redirect(new URL(`/login?error=${encodeURIComponent(e.message)}`, req.url), 303);
  }
  if (!user) return Response.redirect(new URL('/login?error=Username atau password salah', req.url), 303);

  // A01/A07: unsigned, client-controlled cookies decide identity and role.
  const headers = new Headers({ Location: '/admin' });
  headers.append('Set-Cookie', `user_id=${user.id}; Path=/`);
  headers.append('Set-Cookie', `role=${user.role}; Path=/`);
  return new Response(null, { status: 303, headers });
}
