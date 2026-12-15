// npm run db:seed — drop, recreate and seed the KarcisUrang database. Deterministic and idempotent.
import { readFileSync } from 'node:fs';
import pg from 'pg';
import { generateEvents } from './generate-events.mjs';

const t0 = performance.now();
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

// Rows as arrays in column order; one INSERT ... SELECT FROM unnest() per table.
const insert = (table, cols, types, rows) =>
  client.query(
    `INSERT INTO ${table} (${cols.join(', ')}) SELECT * FROM unnest(${types.map((t, i) => `$${i + 1}::${t}[]`).join(', ')})`,
    cols.map((_, i) => rows.map((r) => r[i]))
  );

// A04:2025 Cryptographic Failures — passwords and api_key stored in plaintext.
// A07:2025 Authentication Failures — default weak credentials (admin/admin123, budi/password).
// Roles (lib/rbac.js): admin, organizer (Penyelenggara), user (Pembeli).
const users = [
  [1, 'admin', 'admin123', 'admin@karcisurang.example', 'admin', 'AKIA-KUD-ADMIN-7f3a9c', 'Admin KarcisUrang'],
  [2, 'budi', 'password', 'budi@karcisurang.example', 'user', 'AKIA-KUD-BUDI-11b2e4', 'Budi Santoso'],
  [3, 'siti', 'siti2026', 'siti@karcisurang.example', 'user', 'AKIA-KUD-SITI-98d0aa', 'Siti Rahmawati'],
  [4, 'rina', 'rina2026', 'rina@karcisurang.example', 'organizer', 'AKIA-KUD-RINA-4c71e2', 'Rina Kartika'],
  [5, 'dodi', 'konser123', 'dodi@karcisurang.example', 'organizer', 'AKIA-KUD-DODI-0e93b7', 'Dodi Firmansyah'],
];
const events = [
  [1, 'AWS Community Year-End Meetup', 'Seminar', 'Surabaya', 'Gedung Serbaguna Tunjungan', '2026-12-20', 0, 'Kumpul akhir tahun komunitas cloud Surabaya: talk keamanan aplikasi, demo, dan networking.'],
  [2, 'Gelora Senja Music Fest', 'Festival', 'Jakarta', 'Lapangan Parkir Timur Senayan', '2027-01-16', 450000, 'Festival musik dua panggung dengan deretan band indie dan pop tanah air.'],
  [3, 'Malam Akustik Braga', 'Konser', 'Bandung', 'Aula Braga Creative Hub', '2027-01-23', 175000, 'Konser akustik intim bersama penyanyi-penulis lagu Bandung.'],
  [4, 'Workshop Batik Tulis untuk Pemula', 'Workshop', 'Yogyakarta', 'Sanggar Kampung Taman', '2027-02-06', 120000, 'Belajar mencanting dan mewarnai kain batik tulis, bahan sudah termasuk.'],
  [5, 'Bali Sunrise Run 10K', 'Olahraga', 'Bali', 'Pantai Sanur', '2027-02-21', 250000, 'Lari pagi 10K dan 5K menyusuri pesisir Sanur. Termasuk jersey dan medali.'],
  [6, 'Seminar Karier Data & AI', 'Seminar', 'Jakarta', 'Auditorium Kuningan Center', '2027-03-06', 85000, 'Panel praktisi data dan AI berbagi jalur karier, portofolio, dan tips wawancara.'],
  [7, 'Konser Orkestra Nusantara', 'Konser', 'Surabaya', 'Balai Pemuda Surabaya', '2027-03-13', 300000, 'Aransemen orkestra untuk lagu-lagu daerah dari Sabang sampai Merauke.'],
  [8, 'Festival Kuliner Malioboro', 'Festival', 'Yogyakarta', 'Plaza Ngasem', '2027-04-03', 25000, 'Ratusan tenant kuliner khas Jawa, live music, dan demo masak setiap malam.'],
];
const tiers = [
  [1, 'Gratis (RSVP)', 0, 200], [1, 'Supporter + Merch', 150000, 50],
  [2, 'Presale', 450000, 1000], [2, 'Reguler', 550000, 3000], [2, 'VIP', 1250000, 300],
  [3, 'Festival', 175000, 250], [3, 'Duduk Depan', 300000, 60],
  [4, 'Peserta', 120000, 30], [4, 'Peserta + Kain Premium', 220000, 15],
  [5, '5K', 250000, 800], [5, '10K', 325000, 1200],
  [6, 'Online', 85000, 500], [6, 'Onsite', 150000, 200], [6, 'Onsite + Mentoring', 400000, 25],
  [7, 'Balkon', 300000, 400], [7, 'Tribun', 500000, 300], [7, 'VIP', 900000, 80],
  [8, 'Tiket Masuk', 25000, 5000], [8, 'Paket Cicip 10 Kupon', 100000, 1500],
];
const orders = [
  [1, 2, 2, 'Presale', 2, 450000, null, 0, 900000, 'PAID', '2026-12-01T09:14:00.000Z'],
  [2, 3, 4, 'Peserta + Kain Premium', 1, 220000, 'URANGHEMAT', 10, 198000, 'PAID', '2026-12-03T13:42:00.000Z'],
  [3, 2, 7, 'Tribun', 4, 500000, 'AKHIRTAHUN', 25, 1500000, 'PAID', '2026-12-05T19:05:00.000Z'],
  [4, 1, 1, 'Supporter + Merch', 1, 150000, null, 0, 150000, 'PAID', '2026-12-07T08:30:00.000Z'],
  [5, 3, 5, '10K', 2, 325000, null, 0, 650000, 'PENDING', '2026-12-10T06:58:00.000Z'],
  [6, 2, 6, 'Onsite + Mentoring', 1, 400000, null, 0, 400000, 'CANCELLED', '2026-12-12T16:21:00.000Z'],
];
const gen = generateEvents(9); // events 9..20000
// organizer_id: event 1 -> rina (4); events 2..20000 -> rina (4) if id is even, else dodi (5).
const allEvents = [...events, ...gen.events].map((e) => [...e, e[0] === 1 || e[0] % 2 === 0 ? 4 : 5]);
// Explicit tier ids (1..n in seed order) so ids match the original seeder exactly.
const allTiers = [...tiers, ...gen.tiers].map((t, i) => [i + 1, ...t]);

try {
  await client.query('BEGIN');
  await client.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  await insert('users', ['id', 'username', 'password', 'email', 'role', 'api_key', 'full_name'], ['int', 'text', 'text', 'text', 'text', 'text', 'text'], users);
  await insert('events', ['id', 'title', 'category', 'city', 'venue', 'date', 'price', 'description', 'organizer_id'], ['int', 'text', 'text', 'text', 'text', 'date', 'int', 'text', 'int'], allEvents);
  await insert('ticket_tiers', ['id', 'event_id', 'name', 'price', 'quota'], ['int', 'int', 'text', 'int', 'int'], allTiers);
  await insert('orders', ['id', 'user_id', 'event_id', 'tier', 'qty', 'unit_price', 'promo', 'discount', 'total', 'status', 'created_at'], ['int', 'int', 'int', 'text', 'int', 'int', 'text', 'int', 'int', 'text', 'text'], orders);
  await client.query("INSERT INTO promos VALUES ('URANGHEMAT', 10), ('AKHIRTAHUN', 25)");
  await client.query("INSERT INTO vault VALUES ('flag', $1)", [process.env.TARGET_FLAG || 'KUD{local}']);
  // Explicit ids above bypass the SERIAL sequences: move them past the seeded rows.
  for (const t of ['users', 'ticket_tiers', 'orders']) await client.query(`SELECT setval(pg_get_serial_sequence('${t}', 'id'), (SELECT MAX(id) FROM ${t}))`);
  await client.query('COMMIT');
} catch (e) {
  await client.query('ROLLBACK');
  throw e;
} finally {
  await client.end();
}
console.log(`Seeded ${users.length} users, ${allEvents.length} events, ${allTiers.length} tiers, ${orders.length} orders in ${Math.round(performance.now() - t0)} ms`);
