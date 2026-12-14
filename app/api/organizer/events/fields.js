// Shared by the organizer create/update routes (not a route itself).
export const see = (path) => new Response(null, { status: 303, headers: { Location: path } });

const s = (v) => (v == null ? '' : String(v).trim());

// Normalises title/category/city/venue/date/price/description; returns { error } on bad input.
export function eventFields(b = {}) {
  const f = { title: s(b.title), category: s(b.category), city: s(b.city), venue: s(b.venue), date: s(b.date), description: s(b.description) };
  f.price = parseInt(b.price, 10) || 0;
  if (!f.title) return { error: 'Judul event wajib diisi' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) || isNaN(Date.parse(f.date))) return { error: 'Tanggal tidak valid (YYYY-MM-DD)' };
  if (f.price < 0) return { error: 'Harga tidak boleh negatif' };
  return f;
}
