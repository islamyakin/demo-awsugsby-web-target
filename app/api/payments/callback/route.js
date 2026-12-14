import { pool, toId } from '@/lib/db';

// "Payment gateway webhook": accepts form or JSON { order_id, status, signature }.
export async function POST(req) {
  const isJson = req.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await req.json() : Object.fromEntries(await req.formData());
  const id = toId(body.order_id) ?? 0;
  const status = String(body.status || 'PAID').toUpperCase();
  // A08:2025 Software or Data Integrity Failures — body.signature is never verified, so anyone can
  // POST { order_id, status: "PAID" } and mark any order as paid.
  await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);
  if (isJson) return Response.json({ ok: true, order_id: id, status });
  return new Response(null, { status: 303, headers: { Location: `/orders/${id}` } });
}
