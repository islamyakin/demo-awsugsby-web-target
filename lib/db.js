import { DatabaseSync } from 'node:sqlite';

// In-memory, reseeded on every restart. Passwords in plaintext on purpose (A02).
function init() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, password TEXT, email TEXT, role TEXT, api_key TEXT);
    CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER, description TEXT);
    INSERT INTO users VALUES
      (1, 'admin', 'admin123', 'admin@sbycloud.local', 'admin', 'AKIA-DEMO-ADMIN-7f3a9c'),
      (2, 'budi', 'password', 'budi@sbycloud.local', 'user', 'AKIA-DEMO-BUDI-11b2e4'),
      (3, 'siti', 'siti2026', 'siti@sbycloud.local', 'user', 'AKIA-DEMO-SITI-98d0aa');
    INSERT INTO products VALUES
      (1, 'Kaos Cloud Surabaya', 150000, 'Kaos hitam bordir awan'),
      (2, 'Stiker Pack DevOps', 25000, 'Isi 10 stiker'),
      (3, 'Tumbler Serverless', 120000, 'Tetap dingin tanpa server'),
      (4, 'Hoodie Year-End 2026', 350000, 'Edisi terbatas meetup akhir tahun');
  `);
  return db;
}

export const db = (globalThis.__db ??= init());
