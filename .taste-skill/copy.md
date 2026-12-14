# Copy draft: KarcisUrang (semua halaman, Bahasa Indonesia)

```
FACT SHEET (dari brief, scripts/generate-events.mjs dan seed lama lib/db.js; dicek 2026-12-14)
- Apa ini: tempat cari dan pesan tiket event. Kind: software. Main action: "Cari tiket".
- Untuk siapa: orang yang mau datang ke konser, festival, seminar, workshop, atau event olahraga
  di 10 kota. Bukan untuk: kota di luar 10 kota itu (tidak ada datanya).
- Angka (semua dari generator): 20.000 event (TOTAL_EVENTS = 20000; id 1-8 tulisan tangan,
  9-20000 generator). 5 kategori: Konser, Festival, Seminar, Workshop, Olahraga.
  10 kota: Surabaya, Jakarta, Bandung, Yogyakarta, Bali, Medan, Makassar, Semarang, Malang, Solo.
  Tanggal generator: 15 Des 2026 + 0..399 hari, jadi paling akhir 18 Januari 2028.
  Kelas tiket: Presale (x1), Reguler (x1.25), VIP (x2.5); 2 atau 3 kelas per event berbayar;
  event gratis punya satu kelas "Gratis (RSVP)". PER_PAGE = 24, urut date, id.
- Venue (nama asli dari generator): Balai Pemuda, Taman Bungkul, Gelora Bung Tomo, Sabuga,
  Gedung Merdeka, Lawang Sewu, Simpang Lima, Pantai Losari, Benteng Rotterdam, Taman Ismail
  Marzuki, Jogja Expo Center, Garuda Wisnu Kencana, Lapangan Merdeka, Stadion Gajayana,
  Benteng Vastenburg. (Tidak memakai hitungan "45 venue": event 1-8 tulisan tangan bisa
  menambah variasi nama venue.)
- Detail kategori (dari deskripsi seed): Konser "satu malam, tata suara dan cahaya kelas
  festival"; Festival "akhir pekan, tenant, panggung musik, area keluarga"; Seminar "praktisi,
  tanya jawab, networking"; Workshop "kelompok kecil, bahan dan perlengkapan disediakan";
  Olahraga "jersey, medali finisher, refreshment".
- Promo (seed lama db.js, harus tetap ada di seed Postgres): AKHIRTAHUN 25%, URANGHEMAT 10%.
  Kode dicek tanpa beda huruf besar/kecil (RegExp flag 'i').
- Status pesanan di DB: PENDING, PAID. Label UI: PENDING = "Menunggu pembayaran",
  PAID = "Lunas"; nilai lain tampil mentah apa adanya.
- Klien: brand "KarcisUrang"; tagline verbatim "Ticketing buat event yang urang pengen
  datengin."; operator "PT Karcis Urang Digital (KUD)". Tidak ada alamat, telepon, akun sosmed.
- Kontak: tombol mailto saja, alamat tidak dicetak: bantuan@karcisurang.example,
  mitra@karcisurang.example.
- Enemy / limit: tidak ada di brief; tidak dikarang. Satu batas nyata: pencarian hanya cocok ke
  judul event (WHERE title LIKE), jadi copy menyuruh "ketik judul event".
- Tidak ada: ulasan, rating, jumlah pengguna, logo partner, halaman Privasi/Syarat, halaman
  daftar akun, logout, lupa password. Jangan dibuat linknya.

PAGE SHAPE (beranda, 1440x900, software, 60-80 kata per layar)
1. hero (collage, 1 layar): h1 + sub-line + form cari (q, kategori) + "Cari tiket".
2. kategori (1 layar, moment liquid-type: lima nama kategori sebagai huruf besar): 5 kartu link.
3. jadwal (2 layar): daftar event 24 per halaman, paginasi, hasil cari tampil di sini.
4. cara beli (1 layar): 4 langkah bernomor (urutan memang isinya).
5. kota (1 layar): 10 kota dengan venue nyata.
6. close (1 layar): fakta tanggal + promo + "Cari tiket".
Footer: tagline, operator, link, tombol email, tahun.

DEVICE BUDGET (dipakai di draft ini)
- Heading dua fragmen: 0. Number-pair: 0. Negation run: 0. Kontras "bukan X, tapi Y": 0.
- Brand line: 1 (tagline klien, di footer, kata-kata klien sendiri).
- Strip angka: 0 (angka ada di kalimat). Eyebrow: 0. Step number: 1 bagian (cara beli).
- Kata kebajikan (jujur, tenang, mudah, praktis, terpercaya): 0. Tanda seru: 0.
- Testimoni: 0. Janji waktu respons: 0.
```

Voice: santai-faktual, ikut gaya tagline klien (register 1 facts only, satu gerak dari 12: bahasa sehari-hari "buat", "kamu")
Pairs: santai, tidak slengean; jelas, tidak kaku; data event yang bicara
Person: "kamu" untuk pembeli; KarcisUrang jadi subjek di kalimat fitur; tidak pakai "kami" kecuali footer
Sentences: kebanyakan 6 sampai 16 kata; satu kalimat panjang per bagian, di tempat yang menjelaskan cara kerja
Humour: tidak ada di hero, harga, checkout, pembayaran, login
House words: event, tiket, kelas tiket, pesanan, Tiket Saya, kode promo, penyelenggara, Login; kata yang sama setiap kali
Never: kata kebajikan tentang diri sendiri, angka bukti karangan, ulasan, "dan masih banyak lagi", tanda seru, kata demo/uji/latihan di UI

## Meta

KarcisUrang: tiket konser, festival, dan workshop di 10 kota

Cari dan pesan tiket dari 20.000 event di 10 kota: konser, festival, seminar, workshop, dan olahraga. Bayar dan cek pesanan di Tiket Saya.

Notes: judul tab halaman lain: "Tiket Saya · KarcisUrang", "Pesanan #<id> · KarcisUrang", "<judul event> · KarcisUrang", "Login · KarcisUrang", "Dashboard penyelenggara · KarcisUrang", "Panel admin · KarcisUrang".

## Nav

Notes: logo teks, link ke /
KarcisUrang

Notes: link nav, urutan ini
- Event
- Tiket Saya
- Penyelenggara
- Admin
- Login

Notes: tombol nav (opsional, ke /#cari; kata yang sama dengan hero dan close)
- Cari tiket

Notes: kalau cookie user ada, ganti "Login" dengan teks ini
Masuk sebagai <username>

## Hero

# Tiket konser, festival, dan workshop di 10 kota

20.000 event dari Medan sampai Makassar, di venue seperti Balai Pemuda, Sabuga, dan Lawang Sewu. Ketik judulnya, pilih kelas tiket, lalu bayar di sini.

Notes: form GET ke /, input name="q", select name="category"
- Judul event
- Kategori
- Semua kategori
- Cari tiket

Notes: kolase hero memakai kartu event asli dari DB (judul, kota, tanggal, harga), tanpa caption.

Notes: Beranda, bagian kategori (moment liquid-type menyetel lima nama kategori sebagai huruf besar)

## Lima kategori event

Pilih satu kategori untuk melihat event-nya saja, dari konser malam sampai lari pagi.

### Konser

Satu malam penuh, tata suara dan cahaya kelas festival.

### Festival

Akhir pekan dengan tenant, panggung musik, dan area keluarga.

### Seminar

Sesi bareng praktisi, lengkap dengan tanya jawab dan networking.

### Workshop

Kelas praktik kelompok kecil. Bahan dan perlengkapan disediakan.

### Olahraga

Fun run, half marathon, sampai turnamen futsal. Jersey dan medali finisher termasuk.

Notes: Beranda, bagian jadwal (id="event", target link nav Event)

## Jadwal event terdekat

Urut dari tanggal paling dekat, 24 event per halaman.

Notes: kartu event: judul, kategori, kota dan venue, tanggal (format "Minggu, 20 Desember 2026"), harga terendah "Mulai Rp 150.000" atau "Gratis"; seluruh kartu link ke /events/<id>
- Lihat tiket

Notes: paginasi (pageHref), tetap
- Sebelumnya
- Berikutnya

Notes: teks posisi halaman
Halaman <p> dari <total>

Notes: hasil cari, tetap persis seperti kode: Hasil pencarian untuk: <b>${q}</b> (dangerouslySetInnerHTML). Jumlah hasil di bawahnya:
<n> event ditemukan

Notes: hasil kosong
Belum ada event dengan judul itu. Coba kata yang lebih pendek, atau pilih Semua kategori.

Notes: error pencarian, tetap persis seperti kode: "SQL error" + pesan mentah Postgres.

Notes: Beranda, bagian cara beli (nomor langkah dipakai: urutan memang isinya)

## Cara beli tiket

Setiap pesanan langsung tercatat di Tiket Saya, sudah dibayar atau belum.

### 1. Cari event dari judulnya

Ketik judul event di kolom pencarian, atau pilih kategori.

### 2. Pilih kelas tiket

Event berbayar punya kelas Presale, Reguler, dan kadang VIP. Event gratis cukup RSVP.

### 3. Isi jumlah dan kode promo

Kode promo boleh huruf besar atau kecil. Potongannya dihitung dari total.

### 4. Bayar dari halaman pesanan

Status berubah dari Menunggu pembayaran jadi Lunas.

Notes: Beranda, bagian kota

## Event di 10 kota

Setiap event tercatat dengan venue-nya, jadi kamu tahu tempatnya sebelum pesan.

- Surabaya: Balai Pemuda, Taman Bungkul, Gelora Bung Tomo
- Jakarta: Taman Ismail Marzuki, Hall Kemayoran, Pantai Ancol
- Bandung: Sabuga, Gedung Merdeka, Lapangan Gasibu
- Yogyakarta: Jogja Expo Center, Plaza Ngasem, Alun-Alun Kidul
- Bali: Garuda Wisnu Kencana, Pantai Sanur, Ubud Open Stage
- Medan: Lapangan Merdeka, Tiara Convention Hall
- Makassar: Pantai Losari, Benteng Rotterdam
- Semarang: Lawang Sewu, Simpang Lima
- Malang: Stadion Gajayana, Lapangan Rampal
- Solo: Benteng Vastenburg, Taman Balekambang

## Close

## Jadwal event sampai Januari 2028

Pakai kode AKHIRTAHUN buat potongan 25% waktu pesan tiket.

- Cari tiket

Notes: Halaman detail event (/events/[id]). h1 = judul event dari DB.

# AWS Community Year-End Meetup

Notes: baris info di bawah h1: kategori · hari dan tanggal · venue, kota
Seminar · Minggu, 20 Desember 2026 · Gedung Serbaguna Tunjungan, Surabaya

## Tentang event

Notes: isi = kolom description dari DB.

## Kelas tiket

Harga per tiket. Kuota menunjukkan jumlah tiket di tiap kelas.

Notes: baris tiap kelas: nama kelas, harga "Rp 150.000" atau "Gratis", kuota "Kuota 1.240 tiket"

## Pesan tiket

Pilih kelas dan jumlah tiket. Total akhir tampil di halaman pesanan.

Notes: form POST /api/orders (native, jalan tanpa JS). Label field:
- Kelas tiket
- Jumlah tiket
- Kode promo (opsional)

Notes: hint di bawah kode promo
Huruf besar atau kecil sama saja.

Notes: tombol submit
- Pesan tiket

Notes: kalau belum login, ganti form dengan baris dan tombol ini
Login dulu supaya pesananmu tersimpan di Tiket Saya.
- Login

Notes: error di bawah field-nya
Pilih salah satu kelas tiket.
Kode promo itu tidak terdaftar. Cek ejaannya atau kosongkan kolomnya.

Notes: link balik ke beranda
- Lihat event lain

Notes: event tidak ada

# Event tidak ditemukan

Event dengan nomor itu tidak ada di KarcisUrang. Cari judulnya dari halaman depan.

- Cari tiket

Notes: Halaman Tiket Saya (/orders)

# Tiket Saya

Semua pesanan dari akun <username>, yang terbaru di atas. Pesanan yang belum dibayar bisa dibayar dari halaman pesanannya.

Notes: kolom tabel
- No. pesanan
- Event
- Kelas tiket
- Jumlah tiket
- Total
- Status

Notes: link di tiap baris
- Lihat pesanan

Notes: kosong
Belum ada pesanan di akun ini. Tiket yang kamu pesan muncul di sini.
- Cari tiket

Notes: belum login
Login dulu untuk melihat pesananmu.
- Login

Notes: Halaman detail pesanan (/orders/[id]). h1 dinamis.

# Pesanan #<id>

Notes: baris rincian (label kiri, nilai kanan)
- Event
- Tanggal event
- Venue
- Kelas tiket
- Jumlah tiket
- Harga satuan
- Kode promo
- Diskon
- Total
- Status
- Dibuat

Notes: badge status: PENDING dan PAID
Menunggu pembayaran
Lunas

Notes: pesan setelah pesanan dibuat (redirect dari checkout)
Pesanan dibuat. Statusnya Menunggu pembayaran sampai kamu bayar.

## Pembayaran

Notes: kalau status PENDING. Form POST /api/payments/callback (native) dengan order_id, status, signature.
Bayar <total> supaya status pesanan ini jadi Lunas.
- Bayar sekarang

Notes: kalau status PAID
Pembayaran untuk pesanan ini sudah diterima.

Notes: pesan setelah bayar
Pembayaran diterima. Status pesanan sekarang Lunas.

Notes: link bawah
- Lihat Tiket Saya

Notes: pesanan tidak ada

# Pesanan tidak ditemukan

Nomor pesanan itu tidak ada. Cek lagi nomornya di Tiket Saya.

- Lihat Tiket Saya

Notes: Halaman login (/login). Form native POST /api/login.

# Login ke KarcisUrang

Pakai username dan password akun KarcisUrang kamu.

Notes: label field
- Username
- Password

Notes: tombol submit
- Login

Notes: ?error= default (kalau parameter error kosong atau tidak dikenal)
Username atau password salah. Cek lagi, lalu login ulang.

Notes: Dashboard penyelenggara (/organizer)

# Dashboard penyelenggara

Dua alat buat persiapan hari H: pratinjau halaman promosi event dan cek koneksi server di venue.

## Pratinjau halaman event

Tempel URL halaman promosi atau poster event. Server KarcisUrang mengambil halaman itu dan menampilkan isinya di bawah form.

Notes: form GET /api/fetch, input name="url"
- URL halaman
- Ambil pratinjau

Notes: judul blok hasil
Isi halaman

## Cek koneksi server venue

Masukkan nama host atau alamat IP scanner tiket di venue. Hasil ping tampil apa adanya.

Notes: form GET /api/ping, input name="host"
- Host
- Jalankan ping

Notes: tombol jQuery 1.12.4 (buka/tutup contoh, satu-satunya pemakaian jQuery)
- Lihat contoh host
- Tutup contoh host

Notes: isi contoh yang dibuka-tutup
Nama host seperti scanner-gerbang-1, atau alamat IP lokal seperti 192.168.1.20.

## Jual tiket di KarcisUrang

Mau event kamu tampil di sini? Kirim detail event ke tim mitra lewat email.

Notes: mailto:mitra@karcisurang.example (alamat tidak dicetak)
- Email tim mitra

Notes: Panel admin (/admin)

# Panel admin

Akun, pesanan terbaru, dan log aktivitas KarcisUrang di satu halaman.

## Pengguna

Semua akun terdaftar dengan role-nya.

Notes: kolom = semua key baris users apa adanya (users.map((u) => ({ ...u }))).

## Pesanan terbaru

Pesanan terakhir dari semua akun, yang terbaru di atas.

## Log aktivitas

Setiap login yang berhasil tercatat di sini dengan waktunya.

Notes: kalau cookie role bukan admin

# Khusus admin

Halaman ini hanya untuk akun dengan role admin.

- Login

Notes: halaman 404

# Halaman tidak ditemukan

Alamat ini tidak ada di KarcisUrang. Daftar event ada di halaman depan.

- Cari tiket

## Footer

KarcisUrang

Ticketing buat event yang urang pengen datengin.

Dioperasikan oleh PT Karcis Urang Digital (KUD)

Notes: link footer
- Event
- Tiket Saya
- Penyelenggara

Notes: tombol mailto, alamat tidak dicetak: bantuan@karcisurang.example dan mitra@karcisurang.example
- Email tim bantuan
- Email tim mitra

© 2026 KarcisUrang
