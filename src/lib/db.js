import { DatabaseSync } from 'node:sqlite'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = path.join(process.cwd(), 'data')
const DB_PATH = path.join(DATA_DIR, 'app.db')

let dbInstance = null

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false
  const [salt, keyHex] = storedHash.split(':')
  const keyBuf = Buffer.from(keyHex, 'hex')
  const derived = crypto.scryptSync(String(password), salt, 64)
  if (keyBuf.length !== derived.length) return false
  return crypto.timingSafeEqual(keyBuf, derived)
}

export function formatTimestamp(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function maskAddress(address, walletType) {
  if (!address) return ''
  const s = String(address).trim()
  if (walletType?.toLowerCase().includes('usdt') && s.length > 10) {
    return `${s.slice(0, 4)}******${s.slice(-4)}`
  }
  if (s.length >= 6) {
    return `${s.slice(0, 2)}******${s.slice(-3)}`
  }
  return s
}

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      uid TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      withdraw_password_hash TEXT,
      vip_level INTEGER NOT NULL DEFAULT 0,
      balance REAL NOT NULL DEFAULT 0.16,
      recharge_total REAL NOT NULL DEFAULT 0,
      total_income REAL NOT NULL DEFAULT 0,
      today_income REAL NOT NULL DEFAULT 0,
      refer_code TEXT UNIQUE NOT NULL,
      referred_by TEXT,
      language TEXT NOT NULL DEFAULT 'English',
      avatar TEXT NOT NULL DEFAULT '/images/avatar.jpg',
      last_power_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bound_wallets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      wallet_type TEXT NOT NULL,
      account_address TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deposits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      display_amount TEXT NOT NULL,
      method TEXT NOT NULL,
      channel TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS withdrawals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      fee REAL NOT NULL,
      net_amount REAL NOT NULL,
      currency TEXT NOT NULL,
      display_amount TEXT NOT NULL,
      method TEXT NOT NULL,
      target_address TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS equipment_plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level INTEGER UNIQUE NOT NULL,
      name TEXT NOT NULL,
      daily_income REAL NOT NULL,
      cash_pledge REAL NOT NULL,
      upgrade_bonus REAL NOT NULL,
      image TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gift_codes (
      code TEXT PRIMARY KEY,
      amount REAL NOT NULL,
      description TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gift_redemptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      code TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, code),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `)
}

function seedDatabase(db) {
  const planCount = db.prepare('SELECT COUNT(*) as count FROM equipment_plans').get().count
  if (planCount === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO equipment_plans (level, name, daily_income, cash_pledge, upgrade_bonus, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    insertPlan.run(1, 'Vip 1', 50, 950, 300, '/images/vip1.jpg')
    insertPlan.run(2, 'Vip 2', 200, 3500, 500, '/images/vip2.jpg')
    insertPlan.run(3, 'Vip 3', 750, 12000, 700, '/images/vip3.jpg')
    insertPlan.run(4, 'Vip 4', 2000, 40000, 900, '/images/vip4.jpg')
  }

  const noticeCount = db.prepare('SELECT COUNT(*) as count FROM notices').get().count
  if (noticeCount === 0) {
    const insertNotice = db.prepare('INSERT INTO notices (title, body, created_at) VALUES (?, ?, ?)')
    insertNotice.run(
      'Welcome to JEXO Green Energy',
      'Activate your daily Start Power session every day to earn green energy rewards. Upgrade to VIP Equipment to unlock higher daily income and upgrade bonuses.',
      '2026-12-20 10:00:00'
    )
    insertNotice.run(
      'Withdrawal Schedule Notice',
      'Withdrawals are processed daily between 10:00 AM and 5:00 PM (17:00). Minimum withdrawal is ৳200 for bKash/Nagad and 10 USDT for crypto. Fee is 15%.',
      '2026-12-21 14:30:00'
    )
    insertNotice.run(
      'Invite Friends & Earn Rewards',
      'Share your referral link with friends to build your team and receive commission rewards across Level 1, Level 2, and Level 3.',
      '2026-12-22 09:15:00'
    )
  }

  const giftCount = db.prepare('SELECT COUNT(*) as count FROM gift_codes').get().count
  if (giftCount === 0) {
    const insertGift = db.prepare('INSERT INTO gift_codes (code, amount, description) VALUES (?, ?, ?)')
    insertGift.run('WELCOME50', 50, 'New member welcome bonus')
    insertGift.run('JEXO100', 100, 'JEXO green energy reward')
    insertGift.run('GREEN25', 25, 'Daily eco bonus')
  }

  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (
        uid, name, phone, password_hash, withdraw_password_hash,
        vip_level, balance, recharge_total, total_income, today_income,
        refer_code, referred_by, language, avatar, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const result = insertUser.run(
      '1 1043890',
      'Sumon',
      '01783148871',
      hashPassword('password123'),
      hashPassword('123456'),
      0,
      0.16,
      1200.0,
      50.0,
      0.67,
      'JEXO1043',
      null,
      'English',
      '/images/avatar.jpg',
      '2026-08-15 10:00:00'
    )
    const userId = Number(result.lastInsertRowid)

    db.prepare(`
      INSERT INTO bound_wallets (user_id, wallet_type, account_address, created_at)
      VALUES (?, ?, ?, ?)
    `).run(userId, 'Nagad', '01712345734', '2026-09-01 09:00:00')

    const insertDeposit = db.prepare(`
      INSERT INTO deposits (user_id, amount, currency, display_amount, method, channel, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    insertDeposit.run(userId, 1270, 'BDT', '৳1,270.00', 'B Kash', 'sendmoney', 'Success', '2026-12-20 19:28:02')
    insertDeposit.run(userId, 1000, 'BDT', '৳1,000.00', 'Nagad', 'sendmoney', 'Pending', '2026-12-20 19:27:50')
    insertDeposit.run(userId, 12, 'USD', '12$', 'USDT', 'TRC20', 'Pending', '2026-12-20 19:27:50')

    const insertWithdraw = db.prepare(`
      INSERT INTO withdrawals (user_id, amount, fee, net_amount, currency, display_amount, method, target_address, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    insertWithdraw.run(userId, 122, 18.3, 103.7, 'BDT', '৳122.00', 'B Kash', '01712345734', 'Completed', '2026-10-01 08:23:37')
    insertWithdraw.run(userId, 100, 15, 85, 'BDT', '৳100.00', 'Nagad', '01712345734', 'Rejected', '2026-09-01 11:51:06')
    insertWithdraw.run(userId, 10, 1.5, 8.5, 'USD', '$10', 'USDT', 'TX9a82bC123456', 'Pending', '2026-09-01 11:53:07')

    const insertRecord = db.prepare(`
      INSERT INTO user_records (user_id, title, category, amount, created_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    insertRecord.run(userId, 'Daily Power Generation', 'Power', 0.67, '2026-12-24 08:30:00')
    insertRecord.run(userId, 'Welcome Energy Bonus', 'Bonus', 50.0, '2026-12-20 19:30:00')
    insertRecord.run(userId, 'Referral Team Reward', 'Income', 12.5, '2026-12-18 16:45:00')

    // Add 2 referred team members for demo
    insertUser.run(
      '1 1043891',
      'Rakib Hasan',
      '01711223344',
      hashPassword('password123'),
      null,
      1,
      240.0,
      950.0,
      150.0,
      50.0,
      'JEXO1044',
      'JEXO1043',
      'English',
      '/images/avatar.jpg',
      '2026-11-10 12:00:00'
    )
    insertUser.run(
      '1 1043892',
      'Nusrat Jahan',
      '01899887766',
      hashPassword('password123'),
      null,
      2,
      820.0,
      3500.0,
      600.0,
      200.0,
      'JEXO1045',
      'JEXO1043',
      'English',
      '/images/avatar.jpg',
      '2026-11-28 15:20:00'
    )
  }
}

export function getDb() {
  if (dbInstance) return dbInstance
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }
  const db = new DatabaseSync(DB_PATH)
  initSchema(db)
  seedDatabase(db)
  dbInstance = db
  return db
}
