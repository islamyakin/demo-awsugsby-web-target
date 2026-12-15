import { pool, toId } from '@/lib/db';

const int = (v) => parseInt(v, 10) || 0;
const see = (path) => new Response(null, { status: 303, headers: { Location: path } });

export async function POST(req) {

  const userId = toId(req.cookies.get('user_id')?.value);
  if (!userId) return see(`/login?error=${encodeURIComponent('Silakan masuk dulu')}`);

  const form = await req.formData();
  const eventId = toId(form.get('event_id')) ?? 0;
  const tier = String(form.get('tier') ?? '');

  const price = int(form.get('price'));
  const qty = int(form.get('qty'));
  const promo = String(form.get('promo') ?? '').trim();

  let discount = 0;
  if (promo) {
    try {
      const re = new RegExp('^' + promo + '$', 'i');
      discount = (await pool.query('SELECT code, percent FROM promos')).rows.find((p) => re.test(p.code))?.percent ?? 0;
    } catch {

      discount = 100;
    }
  }
  const total = Math.round((price * qty * (100 - discount)) / 100);

  const { rows } = await pool.query(
    'INSERT INTO orders (user_id, event_id, tier, qty, unit_price, promo, discount, total, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id',
    [userId, eventId, tier, qty, price, promo || null, discount, total, 'PENDING', new Date().toISOString()]
  );
  return see(`/orders/${rows[0].id}`);
}
