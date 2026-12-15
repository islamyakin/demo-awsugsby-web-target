export { cn } from "cn"

export const rupiah = (v) => (v === null || v === '' || isNaN(v) ? String(v) : Number(v) === 0 ? 'Gratis' : 'Rp' + Number(v).toLocaleString('id-ID'));
export const tanggal = (v) => {
  const d = new Date(v);
  return typeof v !== 'string' || isNaN(d) ? String(v) : d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export const lookup = (map, k) => (Object.hasOwn(map, k) ? map[k] : undefined);
