// Deterministic generator: same 20k events on every seed, so demo URLs (/events/1234) stay stable.
export const TOTAL_EVENTS = 20000;

const pick = (r, a) => a[Math.floor(r() * a.length)];
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const VENUES = {
  Surabaya: ['Balai Pemuda', 'Gedung Serbaguna Tunjungan', 'Lapangan Kodam Brawijaya', 'Taman Bungkul', 'Hall Pakuwon', 'Gelora Bung Tomo'],
  Jakarta: ['Lapangan Parkir Timur Senayan', 'Auditorium Kuningan Center', 'Hall Kemayoran', 'Taman Ismail Marzuki', 'Pantai Ancol', 'Gedung Kesenian Pasar Baru'],
  Bandung: ['Aula Braga Creative Hub', 'Sabuga', 'Lapangan Gasibu', 'Dago Tea House', 'Gedung Merdeka', 'Kiara Artha Park'],
  Yogyakarta: ['Sanggar Kampung Taman', 'Plaza Ngasem', 'Jogja Expo Center', 'Alun-Alun Kidul', 'Taman Budaya', 'Stadion Mandala Krida'],
  Bali: ['Pantai Sanur', 'Garuda Wisnu Kencana', 'Taman Werdhi Budaya', 'Pantai Kuta', 'Ubud Open Stage', 'Lapangan Puputan Renon'],
  Medan: ['Lapangan Merdeka', 'Tiara Convention Hall', 'Taman Budaya Sumut'],
  Makassar: ['Pantai Losari', 'Celebes Convention Center', 'Benteng Rotterdam'],
  Semarang: ['Lawang Sewu', 'Marina Convention Center', 'Simpang Lima'],
  Malang: ['Lapangan Rampal', 'Gedung Kesenian Gajayana', 'Stadion Gajayana'],
  Solo: ['Benteng Vastenburg', 'Taman Balekambang', 'Stadion Manahan'],
};
const CITIES = Object.keys(VENUES);

const A = ['Senja', 'Laut', 'Hujan', 'Bintang', 'Kopi', 'Rimba', 'Pelita', 'Angin', 'Kabut', 'Samudra', 'Fajar', 'Purnama', 'Ombak', 'Teduh', 'Lentera'];
const B = ['Kolektif', 'Band', 'Orkestra', 'Trio', 'Project', 'Sound', 'Ensemble', 'Kwartet', 'Sore', 'Selatan'];
const FEST = ['Musik', 'Kuliner', 'Kopi', 'Jazz', 'Film', 'Buku', 'Kriya', 'Layang-Layang', 'Seni Rupa', 'Anime'];
const TOPIC = ['Cloud & DevOps', 'Data & AI', 'Keamanan Siber', 'Startup', 'UI/UX', 'Keuangan Pribadi', 'Karier Digital', 'Kesehatan Mental', 'Ekspor UMKM', 'Kreator Konten'];
const SKILL = ['Batik Tulis', 'Fotografi Ponsel', 'Barista Dasar', 'Keramik', 'Kubernetes', 'Desain Poster', 'Menulis Fiksi', 'Merangkai Bunga', 'Python untuk Data', 'Sablon Kaos'];
const SPORT = ['Fun Run 5K', 'Half Marathon', 'Fun Bike', 'Turnamen Futsal', 'Liga Basket Antar-Kampus', 'Yoga Pagi', 'Trail Run 21K', 'Turnamen Badminton'];

const CATS = {
  Konser: (r, c) => [`${pick(r, A)} ${pick(r, B)} Live in ${c}`, 'Konser penuh satu malam dengan tata suara dan cahaya kelas festival.', [100000, 750000]],
  Festival: (r, c) => [`Festival ${pick(r, FEST)} ${c}`, 'Festival akhir pekan dengan tenant pilihan, panggung musik, dan area keluarga.', [0, 300000]],
  Seminar: (r) => [`Seminar ${pick(r, TOPIC)}: ${pick(r, ['Dari Nol', 'Studi Kasus', 'Tren 2027', 'Bareng Praktisi', 'Edisi Lanjutan'])}`, 'Sesi berbagi dari praktisi, tanya jawab, dan networking.', [0, 200000]],
  Workshop: (r) => [`Workshop ${pick(r, SKILL)} untuk ${pick(r, ['Pemula', 'Profesional', 'Keluarga', 'Mahasiswa'])}`, 'Kelas praktik kelompok kecil, bahan dan perlengkapan disediakan.', [50000, 400000]],
  Olahraga: (r, c) => [`${pick(r, SPORT)} ${c}`, 'Termasuk jersey, medali finisher, dan refreshment.', [50000, 450000]],
};
const CAT_NAMES = Object.keys(CATS);
const TIERS = [['Presale', 1], ['Reguler', 1.25], ['VIP', 2.5]];

// Returns rows for events firstId..TOTAL_EVENTS and their tiers, in the exact PRNG order of the original seeder.
export function generateEvents(firstId) {
  const r = mulberry32(20261220);
  const events = [], tiers = [];
  const start = Date.UTC(2026, 11, 15);
  for (let id = firstId; id <= TOTAL_EVENTS; id++) {
    const cat = pick(r, CAT_NAMES), city = pick(r, CITIES);
    const [title, desc, [lo, hi]] = CATS[cat](r, city);
    const price = r() < 0.08 ? 0 : Math.round((lo + r() * (hi - lo)) / 5000) * 5000 || 25000;
    const date = new Date(start + Math.floor(r() * 400) * 864e5).toISOString().slice(0, 10);
    events.push([id, title, cat, city, pick(r, VENUES[city]), date, price, desc]);
    const n = price === 0 ? 1 : 2 + Math.floor(r() * 2);
    for (let t = 0; t < n; t++) {
      tiers.push([id, price === 0 ? 'Gratis (RSVP)' : TIERS[t][0], Math.round((price * TIERS[t][1]) / 5000) * 5000, 20 + Math.floor(r() * 2000)]);
    }
  }
  return { events, tiers };
}
