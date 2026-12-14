import { pool } from '@/lib/db';

export const dynamic = 'force-dynamic';

// A01:2025 Broken Access Control — R4 missing function-level access control: the /admin PAGE checks the role,
// but this API behind it has no auth or role check at all and returns every user row (passwords, api_key).
// R5: the nav only HIDES the Admin link for non-admins (UI-only enforcement); this endpoint stays open.
export async function GET() {
  return Response.json((await pool.query('SELECT * FROM users ORDER BY id')).rows);
}
