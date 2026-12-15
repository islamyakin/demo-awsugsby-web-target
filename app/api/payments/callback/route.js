import { pool, toId } from '@/lib/db';

export async function POST(req) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await req.json() : Object.fromEntries(await req.formData());
  const id = toId(body.order_id) ?? 0;
  const status = String(body.status || 'PAID').toUpperCase();

  await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);
  if (isJson) return Response.json({ ok: true, order_id: id, status });
  return new Response(null, { status: 303, headers: { Location: `/orders/${id}` } });
}
