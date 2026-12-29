import crypto from 'node:crypto'
import { MongoClient } from 'mongodb'

const DEFAULT_SETTINGS = [
  { key: 'telegram_support', value: '' },
  { key: 'telegram_group', value: '' },
  { key: 'whatsapp_support', value: '' },
  {
    key: 'support_note',
    value: 'Contact our official support team on Telegram or WhatsApp for deposits, withdrawals, or VIP equipment help.',
  },
  { key: 'usdt_rate', value: '127' },
  { key: 'withdraw_fee_percent', value: '15' },
  { key: 'withdraw_min_bdt', value: '200' },
  { key: 'withdraw_min_usdt', value: '10' },
  { key: 'withdraw_hours', value: '10:00 AM to 5:00 PM (17:00)' },
  { key: 'withdraw_time_enabled', value: '1' },
  { key: 'withdraw_start_hour', value: '10' },
  { key: 'withdraw_end_hour', value: '17' },
  { key: 'show_home_categories', value: '1' },
  // Home page announcement marquee banner (editable from Admin Panel)
  { key: 'home_banner_enabled', value: '1' },
  { key: 'home_banner_title', value: 'EdpHydropower' },
  { key: 'home_banner_text', value: '' },
  // Gift code modal hint text (editable from Admin Panel)
  { key: 'gift_hint_enabled', value: '0' },
  { key: 'gift_hint_text', value: '' },
  // Registration bonus controls (OFF by default)
  { key: 'reg_bonus_enabled', value: '0' },
  { key: 'reg_bonus_amount', value: '0' },
  // Home page popup notice modal (editable in Bengali from Admin Panel)
  { key: 'home_notice_enabled', value: '1' },
  { key: 'home_notice_title', value: 'Notice' },
  {
    key: 'home_notice_body',
    value:
      'EDP Hydropower-এ আপনাকে স্বাগতম! আমাদের প্ল্যাটফর্মে [[জমা (ডিপোজিট)]] ও উত্তোলন (উইথড্রয়াল) সেবা স্বাভাবিকভাবে চালু রয়েছে। আমাদের পাশে থাকার জন্য আপনাকে ধন্যবাদ।',
  },
  // Dynamic website images (editable from Admin Panel via Cloudinary)
  { key: 'img_login_hero', value: '/images/hero-edp-auth.jpg' },
  { key: 'img_register_hero', value: '/images/hero-edp-auth.jpg' },
  { key: 'img_home_hero', value: '/images/hero-edp-dark.jpg' },
  { key: 'img_start_power', value: '/images/start-power.jpg' },
  { key: 'img_account_bg', value: '/images/account-bg.jpg' },
  { key: 'img_cat_solar', value: '/images/cat-solar.jpg' },
  { key: 'img_cat_wind', value: '/images/cat-wind.jpg' },
  { key: 'img_cat_clean', value: '/images/cat-clean.jpg' },
  { key: 'img_cat_green', value: '/images/cat-green.jpg' },
  { key: 'img_cat_renewable', value: '/images/cat-renewable.jpg' },
  { key: 'img_cat_sustainable', value: '/images/cat-sustainable.jpg' },
  // About Us page images (editable from Admin Panel via Cloudinary)
  { key: 'img_about_grid_1', value: '/images/hero-home.jpg' },
  { key: 'img_about_grid_2', value: '/images/hero-edp-dark.jpg' },
  { key: 'img_about_grid_3', value: '/images/start-power.jpg' },
  { key: 'img_about_grid_4', value: '/images/hero-edp-auth.jpg' },
  { key: 'img_about_history', value: '/images/account-bg.jpg' },
  { key: 'img_about_wind', value: '/images/cat-wind.jpg' },
  { key: 'img_about_solar', value: '/images/cat-solar.jpg' },
  { key: 'img_about_hydro', value: '/images/hero-home.jpg' },
  { key: 'img_about_dist', value: '/images/cat-sustainable.jpg' },
]

const DEFAULT_FAQS = [
  { id: 1, question: 'How do I earn daily income?', answer: 'Go to the Work / Start power tab and tap "Start power" once every day to earn your VIP daily reward.' },
  { id: 2, question: 'What is the minimum deposit?', answer: 'Minimum deposit is ৳1,250 for bKash/Nagad and $10 for USDT.' },
  { id: 3, question: 'What is the minimum withdrawal and fee?', answer: 'Minimum withdrawal is ৳200 for bKash/Nagad and 10 USDT for crypto. Withdrawal fee is 15%.' },
  { id: 4, question: 'What are the referral commissions?', answer: 'Deposit commission: Level 1 gets 10% only. Daily income commission: Level 1 gets 12%, Level 2 gets 6%, and Level 3 gets 3%.' },
  { id: 5, question: 'What are the withdrawal hours?', answer: 'Withdrawals are processed daily from 10:00 AM to 5:00 PM (17:00).' },
]

const DEFAULT_PAYMENT_METHODS = [
  { id: 1, method: 'Nagad', label: 'Nagad Personal 1', account_value: '01700-112233', channel: 'sendmoney', is_active: 1, created_at: '2026-12-20 10:00:00' },
  { id: 2, method: 'Nagad', label: 'Nagad Agent 2', account_value: '01800-445566', channel: 'cashout', is_active: 1, created_at: '2026-12-20 10:05:00' },
  { id: 3, method: 'bKash', label: 'bKash Personal 1', account_value: '01900-778899', channel: 'sendmoney', is_active: 1, created_at: '2026-12-20 10:10:00' },
  { id: 4, method: 'bKash', label: 'bKash Agent 2', account_value: '01600-223344', channel: 'cashout', is_active: 1, created_at: '2026-12-20 10:15:00' },
  { id: 5, method: 'USDT', label: 'USDT TRC-20 Wallet', account_value: 'TX9aJexoGreenEnergyTRC20Wallet8899', channel: 'TRC20', is_active: 1, created_at: '2026-12-20 10:20:00' },
  { id: 6, method: 'USDT', label: 'USDT BEP-20 Wallet', account_value: '0x71C9JexoGreenEnergyBEP20Wallet1234', channel: 'BEP20', is_active: 1, created_at: '2026-12-20 10:25:00' },
]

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

export function stripMongoId(doc) {
  if (!doc) return null
  const { _id, ...rest } = doc
  return rest
}

export function round2(n) {
  return Math.round(Number(n || 0) * 100) / 100
}

export async function getNextId(db, name) {
  const res = await db.collection('counters').findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  )
  return Number(res?.seq ?? res?.value?.seq ?? 1)
}

async function seedMongo(db) {
  // Unique/helpful indexes (safe on concurrent cold starts)
  await Promise.allSettled([
    db.collection('users').createIndex({ phone: 1 }, { unique: true }),
    db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('admins').createIndex({ username: 1 }, { unique: true }),
    db.collection('bound_wallets').createIndex({ user_id: 1 }, { unique: true }),
    db.collection('payment_methods').createIndex({ id: 1 }, { unique: true }),
    db.collection('equipment_plans').createIndex({ id: 1 }, { unique: true }),
    db.collection('notices').createIndex({ id: 1 }, { unique: true }),
    db.collection('faqs').createIndex({ id: 1 }, { unique: true }),
    db.collection('site_settings').createIndex({ key: 1 }, { unique: true }),
    db.collection('gift_codes').createIndex({ code: 1 }, { unique: true }),
    db.collection('gift_redemptions').createIndex({ user_id: 1, code: 1 }, { unique: true }),
  ])

  const adminCount = await db.collection('admins').countDocuments()
  if (adminCount === 0) {
    await db.collection('admins').insertOne({
      id: 1,
      username: 'admin',
      password_hash: hashPassword('Admin@2026'),
      updated_at: '2026-12-24 10:00:00',
    })
    await db.collection('counters').updateOne({ _id: 'admins' }, { $set: { seq: 1 } }, { upsert: true })
  }

  const pmCount = await db.collection('payment_methods').countDocuments()
  if (pmCount === 0) {
    await db.collection('payment_methods').insertMany(DEFAULT_PAYMENT_METHODS.map((p) => ({ ...p })))
    await db.collection('counters').updateOne(
      { _id: 'payment_methods' },
      { $set: { seq: DEFAULT_PAYMENT_METHODS.length } },
      { upsert: true }
    )
  }

  const settingsCount = await db.collection('site_settings').countDocuments()
  if (settingsCount === 0) {
    await db.collection('site_settings').insertMany(DEFAULT_SETTINGS.map((s) => ({ ...s })))
  }

  const planCount = await db.collection('equipment_plans').countDocuments()
  if (planCount === 0) {
    await db.collection('equipment_plans').insertMany([
      { id: 1, level: 1, name: 'Vip 1', daily_income: 50, cash_pledge: 950, upgrade_bonus: 300, image: '/images/vip1.jpg' },
      { id: 2, level: 2, name: 'Vip 2', daily_income: 200, cash_pledge: 3500, upgrade_bonus: 500, image: '/images/vip2.jpg' },
      { id: 3, level: 3, name: 'Vip 3', daily_income: 750, cash_pledge: 12000, upgrade_bonus: 700, image: '/images/vip3.jpg' },
      { id: 4, level: 4, name: 'Vip 4', daily_income: 2000, cash_pledge: 40000, upgrade_bonus: 900, image: '/images/vip4.jpg' },
    ])
    await db.collection('counters').updateOne({ _id: 'equipment_plans' }, { $set: { seq: 4 } }, { upsert: true })
  }

  const faqCount = await db.collection('faqs').countDocuments()
  if (faqCount === 0) {
    await db.collection('faqs').insertMany(DEFAULT_FAQS.map((f) => ({ ...f })))
    await db.collection('counters').updateOne({ _id: 'faqs' }, { $set: { seq: DEFAULT_FAQS.length } }, { upsert: true })
  }

  const noticeCount = await db.collection('notices').countDocuments()
  if (noticeCount === 0) {
    await db.collection('notices').insertMany([
      {
        id: 1,
        title: 'Welcome to EDP Hydropower',
        body: 'Activate your daily Start Power session every day to earn green energy rewards. Upgrade to VIP Equipment to unlock higher daily income and upgrade bonuses.',
        created_at: '2026-12-20 10:00:00',
      },
      {
        id: 2,
        title: 'Withdrawal Schedule Notice',
        body: 'Withdrawals are processed daily between 10:00 AM and 5:00 PM (17:00). Minimum withdrawal is ৳200 for bKash/Nagad and 10 USDT for crypto. Fee is 15%.',
        created_at: '2026-12-21 14:30:00',
      },
      {
        id: 3,
        title: 'Invite Friends & Earn Rewards',
        body: 'Share your referral link with friends to build your team and receive commission rewards across Level 1, Level 2, and Level 3.',
        created_at: '2026-12-22 09:15:00',
      },
    ])
    await db.collection('counters').updateOne({ _id: 'notices' }, { $set: { seq: 3 } }, { upsert: true })
  }

  const giftCount = await db.collection('gift_codes').countDocuments()
  if (giftCount === 0) {
    await db.collection('gift_codes').insertMany([
      { code: 'WELCOME50', amount: 50, description: 'New member welcome bonus' },
      { code: 'EDP100', amount: 100, description: 'EDP Hydropower reward' },
      { code: 'GREEN25', amount: 25, description: 'Daily eco bonus' },
    ])
  }

  const userCount = await db.collection('users').countDocuments()
  if (userCount === 0) {
    await db.collection('users').insertMany([
      {
        id: 1,
        uid: '1 1043890',
        name: 'Sumon',
        phone: '01783148871',
        password_hash: hashPassword('password123'),
        withdraw_password_hash: hashPassword('123456'),
        vip_level: 0,
        balance: 0.16,
        recharge_total: 1200.0,
        total_income: 50.0,
        today_income: 0.67,
        refer_code: 'EDP1043',
        referred_by: null,
        language: 'বাংলা',
        avatar: '/images/avatar.jpg',
        last_power_at: null,
        created_at: '2026-08-15 10:00:00',
      },
      {
        id: 2,
        uid: '1 1043891',
        name: 'Rakib Hasan',
        phone: '01711223344',
        password_hash: hashPassword('password123'),
        withdraw_password_hash: null,
        vip_level: 1,
        balance: 240.0,
        recharge_total: 950.0,
        total_income: 150.0,
        today_income: 50.0,
        refer_code: 'EDP1044',
        referred_by: 'EDP1043',
        language: 'বাংলা',
        avatar: '/images/avatar.jpg',
        last_power_at: null,
        created_at: '2026-11-10 12:00:00',
      },
      {
        id: 3,
        uid: '1 1043892',
        name: 'Nusrat Jahan',
        phone: '01899887766',
        password_hash: hashPassword('password123'),
        withdraw_password_hash: null,
        vip_level: 2,
        balance: 820.0,
        recharge_total: 3500.0,
        total_income: 600.0,
        today_income: 200.0,
        refer_code: 'EDP1045',
        referred_by: 'EDP1043',
        language: 'বাংলা',
        avatar: '/images/avatar.jpg',
        last_power_at: null,
        created_at: '2026-11-28 15:20:00',
      },
    ])
    await db.collection('counters').updateOne({ _id: 'users' }, { $set: { seq: 3 } }, { upsert: true })

    await db.collection('bound_wallets').insertOne({
      id: 1,
      user_id: 1,
      wallet_type: 'Nagad',
      account_address: '01712345734',
      created_at: '2026-09-01 09:00:00',
    })
    await db.collection('counters').updateOne({ _id: 'bound_wallets' }, { $set: { seq: 1 } }, { upsert: true })

    await db.collection('deposits').insertMany([
      { id: 1, user_id: 1, amount: 1270, currency: 'BDT', display_amount: '৳1,270.00', method: 'B Kash', channel: 'sendmoney', status: 'Success', created_at: '2026-12-20 19:28:02' },
      { id: 2, user_id: 1, amount: 1000, currency: 'BDT', display_amount: '৳1,000.00', method: 'Nagad', channel: 'sendmoney', status: 'Pending', created_at: '2026-12-20 19:27:50' },
      { id: 3, user_id: 1, amount: 12, currency: 'USD', display_amount: '12$', method: 'USDT', channel: 'TRC20', status: 'Pending', created_at: '2026-12-20 19:27:50' },
    ])
    await db.collection('counters').updateOne({ _id: 'deposits' }, { $set: { seq: 3 } }, { upsert: true })

    await db.collection('withdrawals').insertMany([
      { id: 1, user_id: 1, amount: 122, fee: 18.3, net_amount: 103.7, currency: 'BDT', display_amount: '৳122.00', method: 'B Kash', target_address: '01712345734', status: 'Completed', created_at: '2026-10-01 08:23:37' },
      { id: 2, user_id: 1, amount: 100, fee: 15, net_amount: 85, currency: 'BDT', display_amount: '৳100.00', method: 'Nagad', target_address: '01712345734', status: 'Rejected', created_at: '2026-09-01 11:51:06' },
      { id: 3, user_id: 1, amount: 10, fee: 1.5, net_amount: 8.5, currency: 'USD', display_amount: '$10', method: 'USDT', target_address: 'TX9a82bC123456', status: 'Pending', created_at: '2026-09-01 11:53:07' },
    ])
    await db.collection('counters').updateOne({ _id: 'withdrawals' }, { $set: { seq: 3 } }, { upsert: true })

    await db.collection('user_records').insertMany([
      { id: 1, user_id: 1, title: 'Daily Power Generation', category: 'Power', amount: 0.67, created_at: '2026-12-24 08:30:00' },
      { id: 2, user_id: 1, title: 'Welcome Energy Bonus', category: 'Bonus', amount: 50.0, created_at: '2026-12-20 19:30:00' },
      { id: 3, user_id: 1, title: 'Referral Team Reward', category: 'Income', amount: 12.5, created_at: '2026-12-18 16:45:00' },
    ])
    await db.collection('counters').updateOne({ _id: 'user_records' }, { $set: { seq: 3 } }, { upsert: true })
  }
}

export async function getMongoDb() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set.')
  }
  const dbName = process.env.MONGODB_DB || 'star_barks'

  if (!globalThis.__jexoMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
    })
    globalThis.__jexoMongoClientPromise = client.connect()
  }

  const client = await globalThis.__jexoMongoClientPromise
  const db = client.db(dbName)

  if (!globalThis.__jexoMongoSeedPromise) {
    globalThis.__jexoMongoSeedPromise = seedMongo(db).catch((err) => {
      globalThis.__jexoMongoSeedPromise = null
      throw err
    })
  }
  await globalThis.__jexoMongoSeedPromise

  return db
}

export async function getSiteConfig(db) {
  const settingsRows = await db.collection('site_settings').find({}).toArray()
  const settings = {}
  for (const s of DEFAULT_SETTINGS) settings[s.key] = s.value
  for (const row of settingsRows) settings[row.key] = row.value

  const paymentMethods = (
    await db.collection('payment_methods').find({ is_active: 1 }).sort({ id: 1 }).toArray()
  ).map(stripMongoId)

  const faqs = (
    await db.collection('faqs').find({}).sort({ id: 1 }).toArray()
  ).map(stripMongoId)

  return { settings, paymentMethods, faqs }
}

export async function logAdminAudit(db, { adminUsername = 'admin', action, target = '', details = '' }) {
  try {
    const id = await getNextId(db, 'audit_logs')
    await db.collection('audit_logs').insertOne({
      id,
      admin_username: String(adminUsername || 'admin'),
      action: String(action || 'ACTION'),
      target: String(target || ''),
      details: String(details || ''),
      created_at: formatTimestamp(),
    })
  } catch (err) {
    console.error('Audit log error:', err)
  }
}

export async function logLoginEvent(db, { role = 'user', userId = null, name = '', identifier = '', ip = 'unknown', device = 'Unknown' }) {
  try {
    const id = await getNextId(db, 'login_logs')
    await db.collection('login_logs').insertOne({
      id,
      role: String(role || 'user'),
      user_id: userId !== null ? Number(userId) : null,
      name: String(name || ''),
      identifier: String(identifier || ''),
      ip: String(ip || 'unknown'),
      device: String(device || 'Unknown'),
      created_at: formatTimestamp(),
    })
  } catch (err) {
    console.error('Login log error:', err)
  }
}
