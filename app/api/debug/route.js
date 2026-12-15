export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ node: process.version, cwd: process.cwd(), env: process.env });
}
