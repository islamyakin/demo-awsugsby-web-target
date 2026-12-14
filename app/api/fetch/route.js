// A01:2025 Broken Access Control (SSRF) — fetches any URL server-side, incl. http://169.254.169.254/latest/meta-data/ on EC2 (IMDSv1).
export async function GET(req) {
  const url = new URL(req.url).searchParams.get('url');
  if (!url) return new Response('missing ?url=', { status: 400 });
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(5000) });
    return new Response(await r.text(), { status: r.status, headers: { 'Content-Type': 'text/plain' } });
  } catch (e) {
    return new Response(String(e.cause ?? e), { status: 502 });
  }
}
