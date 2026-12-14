// Clears the session cookies and goes home.
export function POST() {
  const headers = new Headers({ Location: '/' });
  headers.append('Set-Cookie', 'user_id=; Path=/; Max-Age=0');
  headers.append('Set-Cookie', 'role=; Path=/; Max-Age=0');
  return new Response(null, { status: 303, headers });
}
