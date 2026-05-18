import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '..', '..', 'satflow.sqlite');

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

export function setupDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      biz_name TEXT DEFAULT 'My Business',
      btc_addr TEXT,
      plan TEXT DEFAULT 'free',
      plan_expires_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT,
      email TEXT,
      usd REAL NOT NULL,
      btc TEXT,
      description TEXT,
      addr TEXT,
      status TEXT DEFAULT 'pending',
      txid TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS paylinks (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      addr TEXT NOT NULL,
      amount TEXT,
      label TEXT,
      message TEXT,
      uri TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      number TEXT NOT NULL,
      client TEXT NOT NULL,
      email TEXT,
      due TEXT,
      addr TEXT,
      notes TEXT,
      items TEXT,
      total REAL NOT NULL,
      btc_total TEXT,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      plan TEXT NOT NULL,
      txid TEXT,
      amount_btc TEXT,
      status TEXT DEFAULT 'pending',
      activated_at TEXT,
      expires_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
    CREATE INDEX IF NOT EXISTS idx_paylinks_user ON paylinks(user_id);
    CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(user_id);
  `);

  console.log('✅ Database ready');
}

export default db;
