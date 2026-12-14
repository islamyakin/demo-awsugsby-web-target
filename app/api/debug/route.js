export const dynamic = 'force-dynamic';

// A02:2025 Security Misconfiguration — forgotten debug endpoint dumps process.env, incl. DATABASE_URL with the DB password (and AWS keys if set).
// A02:2025 Security Misconfiguration — public/robots.txt advertises this path and /admin (kept label-free so the file reads real).
export function GET() {
  return Response.json({ node: process.version, cwd: process.cwd(), env: process.env });
}
