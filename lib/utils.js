export { cn } from "cn"

// Tolerant of junk values (e.g. UNION-injected rows): fall back to the raw string.
export const rupiah = (v) => (v === null || v === '' || isNaN(v) ? String(v) : Number(v) === 0 ? 'Gratis' : 'Rp' + Number(v).toLocaleString('id-ID'));
export const tanggal = (v) => {
  const d = new Date(v);
  return typeof v !== 'string' || isNaN(d) ? String(v) : d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
// Own-key lookup: role/status/id values can be anything (R2 lets a user store role="__proto__"), so never read the prototype.
export const lookup = (map, k) => (Object.hasOwn(map, k) ? map[k] : undefined);
