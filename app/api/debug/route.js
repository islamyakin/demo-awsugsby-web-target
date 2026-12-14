export const dynamic = 'force-dynamic';

// A05 security misconfiguration: forgotten debug endpoint dumps env (AWS keys, DB creds, ...).
export function GET() {
  return Response.json({ node: process.version, cwd: process.cwd(), env: process.env });
}
