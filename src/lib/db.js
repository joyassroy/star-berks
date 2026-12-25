import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)
const DATA_DIR = isVercel ? path.join(os.tmpdir(), 'jexo-data') : path.join(process.cwd(), 'data')
const DB_PATH = path.join(DATA_DIR, 'app.db')
const FALLBACK_JSON_PATH = path.join(DATA_DIR, 'store.json')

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

const DEFAULT_SETTINGS = [
  { key: 'telegram_support', value: '@jexo_support' },
  { key: 'whatsapp_support', value: '+880 1700-000000' },
  {
    key: 'support_note',
    value: 'Contact our official support team on Telegram or WhatsApp for deposits, withdrawals, or VIP equipment help.',
  },
  { key: 'usdt_rate', value: '127' },
  { key: 'withdraw_fee_percent', value: '15' },
  { key: 'withdraw_min_bdt', value: '200' },
  { key: 'withdraw_min_usdt', value: '10' },
  { key: 'withdraw_hours', value: '10:00 AM to 5:00 PM (17:00)' },
]

const DEFAULT_PAYMENT_METHODS = [
  { id: 1, method: 'Nagad', label: 'Nagad Personal 1', account_value: '01700-112233', channel: 'sendmoney', is_active: 1, created_at: '2026-12-20 10:00:00' },
  { id: 2, method: 'Nagad', label: 'Nagad Agent 2', account_value: '01800-445566', channel: 'cashout', is_active: 1, created_at: '2026-12-20 10:05:00' },
  { id: 3, method: 'bKash', label: 'bKash Personal 1', account_value: '01900-778899', channel: 'sendmoney', is_active: 1, created_at: '2026-12-20 10:10:00' },
  { id: 4, method: 'bKash', label: 'bKash Agent 2', account_value: '01600-223344', channel: 'cashout', is_active: 1, created_at: '2026-12-20 10:15:00' },
  { id: 5, method: 'USDT', label: 'USDT TRC-20 Wallet', account_value: 'TX9aJexoGreenEnergyTRC20Wallet8899', channel: 'TRC20', is_active: 1, created_at: '2026-12-20 10:20:00' },
  { id: 6, method: 'USDT', label: 'USDT BEP-20 Wallet', account_value: '0x71C9JexoGreenEnergyBEP20Wallet1234', channel: 'BEP20', is_active: 1, created_at: '2026-12-20 10:25:00' },
]

function tryLoadNodeSqlite() {
  try {
    const req = eval('require')
    const sqlite = req('node:sqlite')
    return sqlite?.DatabaseSync || null
  } catch {
    return null
  }
}

function createInitialStore() {
  const sumonId = 1
  return {
    counters: {
      users: 3,
      bound_wallets: 1,
      deposits: 3,
      withdrawals: 3,
      equipment_plans: 4,
      user_records: 3,
      notices: 3,
      gift_redemptions: 0,
      admins: 1,
      payment_methods: DEFAULT_PAYMENT_METHODS.length,
    },
    admins: [
      {
        id: 1,
        username: 'admin',
        password_hash: hashPassword('Admin@2026'),
        updated_at: '2026-12-24 10:00:00',
      },
    ],
    admin_sessions: [],
    payment_methods: DEFAULT_PAYMENT_METHODS.map((p) => ({ ...p })),
    site_settings: DEFAULT_SETTINGS.map((s) => ({ ...s })),
    users: [
      {
        id: sumonId,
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
        refer_code: 'JEXO1043',
        referred_by: null,
        language: 'English',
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
        refer_code: 'JEXO1044',
        referred_by: 'JEXO1043',
        language: 'English',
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
        refer_code: 'JEXO1045',
        referred_by: 'JEXO1043',
        language: 'English',
        avatar: '/images/avatar.jpg',
        last_power_at: null,
        created_at: '2026-11-28 15:20:00',
      },
    ],
    sessions: [],
    bound_wallets: [
      {
        id: 1,
        user_id: sumonId,
        wallet_type: 'Nagad',
        account_address: '01712345734',
        created_at: '2026-09-01 09:00:00',
      },
    ],
    deposits: [
      { id: 1, user_id: sumonId, amount: 1270, currency: 'BDT', display_amount: '৳1,270.00', method: 'B Kash', channel: 'sendmoney', status: 'Success', created_at: '2026-12-20 19:28:02' },
      { id: 2, user_id: sumonId, amount: 1000, currency: 'BDT', display_amount: '৳1,000.00', method: 'Nagad', channel: 'sendmoney', status: 'Pending', created_at: '2026-12-20 19:27:50' },
      { id: 3, user_id: sumonId, amount: 12, currency: 'USD', display_amount: '12$', method: 'USDT', channel: 'TRC20', status: 'Pending', created_at: '2026-12-20 19:27:50' },
    ],
    withdrawals: [
      { id: 1, user_id: sumonId, amount: 122, fee: 18.3, net_amount: 103.7, currency: 'BDT', display_amount: '৳122.00', method: 'B Kash', target_address: '01712345734', status: 'Completed', created_at: '2026-10-01 08:23:37' },
      { id: 2, user_id: sumonId, amount: 100, fee: 15, net_amount: 85, currency: 'BDT', display_amount: '৳100.00', method: 'Nagad', target_address: '01712345734', status: 'Rejected', created_at: '2026-09-01 11:51:06' },
      { id: 3, user_id: sumonId, amount: 10, fee: 1.5, net_amount: 8.5, currency: 'USD', display_amount: '$10', method: 'USDT', target_address: 'TX9a82bC123456', status: 'Pending', created_at: '2026-09-01 11:53:07' },
    ],
    equipment_plans: [
      { id: 1, level: 1, name: 'Vip 1', daily_income: 50, cash_pledge: 950, upgrade_bonus: 300, image: '/images/vip1.jpg' },
      { id: 2, level: 2, name: 'Vip 2', daily_income: 200, cash_pledge: 3500, upgrade_bonus: 500, image: '/images/vip2.jpg' },
      { id: 3, level: 3, name: 'Vip 3', daily_income: 750, cash_pledge: 12000, upgrade_bonus: 700, image: '/images/vip3.jpg' },
      { id: 4, level: 4, name: 'Vip 4', daily_income: 2000, cash_pledge: 40000, upgrade_bonus: 900, image: '/images/vip4.jpg' },
    ],
    user_records: [
      { id: 1, user_id: sumonId, title: 'Daily Power Generation', category: 'Power', amount: 0.67, created_at: '2026-12-24 08:30:00' },
      { id: 2, user_id: sumonId, title: 'Welcome Energy Bonus', category: 'Bonus', amount: 50.0, created_at: '2026-12-20 19:30:00' },
      { id: 3, user_id: sumonId, title: 'Referral Team Reward', category: 'Income', amount: 12.5, created_at: '2026-12-18 16:45:00' },
    ],
    notices: [
      {
        id: 1,
        title: 'Welcome to JEXO Green Energy',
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
    ],
    gift_codes: [
      { code: 'WELCOME50', amount: 50, description: 'New member welcome bonus' },
      { code: 'JEXO100', amount: 100, description: 'JEXO green energy reward' },
      { code: 'GREEN25', amount: 25, description: 'Daily eco bonus' },
    ],
    gift_redemptions: [],
  }
}

function hydrateFallbackStore(store) {
  const defaults = createInitialStore()
  if (!store.admins || store.admins.length === 0) store.admins = defaults.admins
  if (!store.admin_sessions) store.admin_sessions = []
  if (!store.payment_methods) store.payment_methods = defaults.payment_methods
  if (!store.site_settings) store.site_settings = defaults.site_settings
  if (!store.counters.admins) store.counters.admins = store.admins.length
  if (!store.counters.payment_methods) store.counters.payment_methods = store.payment_methods.length
  return store
}

function createJsonFallbackDb() {
  if (!fs.existsSync(DATA_DIR)) {
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true })
    } catch {
      // Ignore
    }
  }

  let store
  try {
    if (fs.existsSync(FALLBACK_JSON_PATH)) {
      store = hydrateFallbackStore(JSON.parse(fs.readFileSync(FALLBACK_JSON_PATH, 'utf8')))
    }
  } catch {
    store = null
  }
  if (!store) {
    store = createInitialStore()
    try {
      fs.writeFileSync(FALLBACK_JSON_PATH, JSON.stringify(store))
    } catch {
      // Ignore
    }
  }

  const persist = () => {
    try {
      fs.writeFileSync(FALLBACK_JSON_PATH, JSON.stringify(store))
    } catch {
      // Ignore
    }
  }

  const round2 = (n) => Math.round(Number(n) * 100) / 100
  const clone = (row) => (row ? { ...row } : undefined)

  return {
    __isFallback: true,
    exec() {},
    prepare(rawSql) {
      const sql = rawSql.replace(/\s+/g, ' ').trim()

      return {
        all(...args) {
          if (sql.includes('FROM equipment_plans ORDER BY level ASC')) {
            return [...store.equipment_plans].sort((a, b) => a.level - b.level).map(clone)
          }
          if (sql.includes('FROM notices ORDER BY id DESC')) {
            return [...store.notices].sort((a, b) => b.id - a.id).map(clone)
          }
          if (sql.includes('FROM gift_codes')) {
            return [...store.gift_codes].map(clone)
          }
          if (sql.includes('FROM payment_methods WHERE is_active = 1')) {
            return store.payment_methods.filter((p) => Number(p.is_active) === 1).sort((a, b) => a.id - b.id).map(clone)
          }
          if (sql.includes('FROM payment_methods')) {
            return [...store.payment_methods].sort((a, b) => a.id - b.id).map(clone)
          }
          if (sql.includes('FROM site_settings')) {
            return [...store.site_settings].map(clone)
          }
          if (sql.includes('FROM deposits WHERE user_id = ?')) {
            return store.deposits.filter((d) => d.user_id === args[0]).sort((a, b) => b.id - a.id).map(clone)
          }
          if (sql.includes('FROM deposits')) {
            return store.deposits
              .map((d) => {
                const u = store.users.find((x) => x.id === d.user_id)
                return { ...d, user_name: u?.name || 'User', user_phone: u?.phone || '' }
              })
              .sort((a, b) => b.id - a.id)
          }
          if (sql.includes('FROM withdrawals WHERE user_id = ?')) {
            return store.withdrawals.filter((w) => w.user_id === args[0]).sort((a, b) => b.id - a.id).map(clone)
          }
          if (sql.includes('FROM withdrawals')) {
            return store.withdrawals
              .map((w) => {
                const u = store.users.find((x) => x.id === w.user_id)
                return { ...w, user_name: u?.name || 'User', user_phone: u?.phone || '' }
              })
              .sort((a, b) => b.id - a.id)
          }
          if (sql.includes('FROM user_records WHERE user_id = ?')) {
            return store.user_records.filter((r) => r.user_id === args[0]).sort((a, b) => b.id - a.id).map(clone)
          }
          if (sql.includes('FROM users WHERE referred_by = ?')) {
            return store.users
              .filter((u) => u.referred_by === args[0])
              .sort((a, b) => b.id - a.id)
              .map((u) => ({
                id: u.id,
                uid: u.uid,
                name: u.name,
                phone: u.phone,
                vip_level: u.vip_level,
                recharge_total: u.recharge_total,
                total_income: u.total_income,
                created_at: u.created_at,
              }))
          }
          if (sql.includes('FROM users ORDER BY id DESC')) {
            return [...store.users]
              .sort((a, b) => b.id - a.id)
              .map((u) => {
                const w = store.bound_wallets.find((x) => x.user_id === u.id)
                return {
                  id: u.id,
                  uid: u.uid,
                  name: u.name,
                  phone: u.phone,
                  vip_level: u.vip_level,
                  balance: u.balance,
                  recharge_total: u.recharge_total,
                  total_income: u.total_income,
                  today_income: u.today_income,
                  refer_code: u.refer_code,
                  language: u.language,
                  has_withdraw_password: u.withdraw_password_hash ? 1 : 0,
                  wallet_type: w?.wallet_type || null,
                  wallet_address: w?.account_address || null,
                  created_at: u.created_at,
                }
              })
          }
          return []
        },

        get(...args) {
          if (sql.includes('FROM admin_sessions s JOIN admins a')) {
            const session = store.admin_sessions.find((s) => s.token === args[0])
            if (!session) return undefined
            const a = store.admins.find((x) => x.id === session.admin_id)
            return a ? { id: a.id, username: a.username, updated_at: a.updated_at } : undefined
          }
          if (sql.includes('FROM admins WHERE username = ?')) {
            return clone(store.admins.find((a) => a.username === args[0]))
          }
          if (sql.includes('FROM admins WHERE id = ?')) {
            return clone(store.admins.find((a) => a.id === args[0]))
          }
          if (sql.includes('FROM sessions s JOIN users u')) {
            const session = store.sessions.find((s) => s.token === args[0])
            if (!session) return undefined
            const u = store.users.find((row) => row.id === session.user_id)
            if (!u) return undefined
            return {
              id: u.id,
              uid: u.uid,
              name: u.name,
              phone: u.phone,
              vip_level: u.vip_level,
              balance: u.balance,
              recharge_total: u.recharge_total,
              total_income: u.total_income,
              today_income: u.today_income,
              refer_code: u.refer_code,
              referred_by: u.referred_by,
              language: u.language,
              avatar: u.avatar,
              last_power_at: u.last_power_at,
              created_at: u.created_at,
              has_withdraw_password: u.withdraw_password_hash ? 1 : 0,
            }
          }
          if (sql.includes('FROM deposits WHERE id = ?')) {
            return clone(store.deposits.find((d) => d.id === args[0]))
          }
          if (sql.includes('FROM withdrawals WHERE id = ?')) {
            return clone(store.withdrawals.find((w) => w.id === args[0]))
          }
          if (sql.includes('FROM users WHERE phone = ?')) {
            return clone(store.users.find((u) => u.phone === args[0]))
          }
          if (sql.includes('FROM users WHERE id = ?')) {
            return clone(store.users.find((u) => u.id === args[0]))
          }
          if (sql.includes('FROM bound_wallets WHERE user_id = ?')) {
            return clone(store.bound_wallets.find((w) => w.user_id === args[0]))
          }
          if (sql.includes('FROM equipment_plans WHERE level = ?')) {
            return clone(store.equipment_plans.find((p) => p.level === args[0]))
          }
          if (sql.includes('FROM gift_codes WHERE code = ?')) {
            return clone(store.gift_codes.find((g) => g.code === args[0]))
          }
          if (sql.includes('FROM gift_redemptions WHERE user_id = ? AND code = ?')) {
            return clone(store.gift_redemptions.find((r) => r.user_id === args[0] && r.code === args[1]))
          }
          if (sql.includes('FROM site_settings WHERE key = ?')) {
            return clone(store.site_settings.find((s) => s.key === args[0]))
          }
          return undefined
        },

        run(...args) {
          if (sql.startsWith('INSERT INTO admin_sessions')) {
            store.admin_sessions.push({ token: args[0], admin_id: args[1], created_at: args[2] })
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('DELETE FROM admin_sessions')) {
            store.admin_sessions = store.admin_sessions.filter((s) => s.token !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('UPDATE admins SET username = ?, password_hash = ?, updated_at = ?')) {
            const a = store.admins.find((x) => x.id === args[3])
            if (a) {
              a.username = args[0]
              a.password_hash = args[1]
              a.updated_at = args[2]
            }
            persist()
            return { changes: a ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE admins SET username = ?, updated_at = ?')) {
            const a = store.admins.find((x) => x.id === args[2])
            if (a) {
              a.username = args[0]
              a.updated_at = args[1]
            }
            persist()
            return { changes: a ? 1 : 0 }
          }
          if (sql.startsWith('INSERT INTO payment_methods')) {
            const id = ++store.counters.payment_methods
            store.payment_methods.push({
              id,
              method: args[0],
              label: args[1],
              account_value: args[2],
              channel: args[3],
              is_active: args[4],
              created_at: args[5],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('UPDATE payment_methods SET method = ?')) {
            const p = store.payment_methods.find((x) => x.id === args[5])
            if (p) {
              p.method = args[0]
              p.label = args[1]
              p.account_value = args[2]
              p.channel = args[3]
              p.is_active = args[4]
            }
            persist()
            return { changes: p ? 1 : 0 }
          }
          if (sql.startsWith('DELETE FROM payment_methods')) {
            store.payment_methods = store.payment_methods.filter((x) => x.id !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('INSERT INTO site_settings')) {
            const existing = store.site_settings.find((s) => s.key === args[0])
            if (existing) existing.value = String(args[1])
            else store.site_settings.push({ key: args[0], value: String(args[1]) })
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('UPDATE deposits SET status = ?')) {
            const d = store.deposits.find((x) => x.id === args[1])
            if (d) d.status = args[0]
            persist()
            return { changes: d ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE withdrawals SET status = ?')) {
            const w = store.withdrawals.find((x) => x.id === args[1])
            if (w) w.status = args[0]
            persist()
            return { changes: w ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET balance = ROUND(balance + ?, 2), recharge_total = ROUND(recharge_total + ?, 2)')) {
            const u = store.users.find((x) => x.id === args[2])
            if (u) {
              u.balance = round2(u.balance + args[0])
              u.recharge_total = round2(u.recharge_total + args[1])
            }
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET balance = ROUND(balance + ?, 2) WHERE id = ?')) {
            const u = store.users.find((x) => x.id === args[1])
            if (u) u.balance = round2(u.balance + args[0])
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET name = ?, phone = ?, vip_level = ?, balance = ?, recharge_total = ?, total_income = ?, today_income = ?')) {
            const u = store.users.find((x) => x.id === args[7])
            if (u) {
              u.name = args[0]
              u.phone = args[1]
              u.vip_level = args[2]
              u.balance = round2(args[3])
              u.recharge_total = round2(args[4])
              u.total_income = round2(args[5])
              u.today_income = round2(args[6])
            }
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('DELETE FROM bound_wallets WHERE user_id = ?')) {
            store.bound_wallets = store.bound_wallets.filter((w) => w.user_id !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('UPDATE bound_wallets SET wallet_type = ?, account_address = ?')) {
            const w = store.bound_wallets.find((x) => x.user_id === args[2])
            if (w) {
              w.wallet_type = args[0]
              w.account_address = args[1]
            }
            persist()
            return { changes: w ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE equipment_plans SET daily_income = ?')) {
            const p = store.equipment_plans.find((x) => x.id === args[3])
            if (p) {
              p.daily_income = args[0]
              p.cash_pledge = args[1]
              p.upgrade_bonus = args[2]
            }
            persist()
            return { changes: p ? 1 : 0 }
          }
          if (sql.startsWith('INSERT INTO notices')) {
            const id = ++store.counters.notices
            store.notices.push({ id, title: args[0], body: args[1], created_at: args[2] })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('DELETE FROM notices')) {
            store.notices = store.notices.filter((n) => n.id !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('INSERT INTO gift_codes')) {
            const existing = store.gift_codes.find((g) => g.code === args[0])
            if (existing) {
              existing.amount = args[1]
              existing.description = args[2]
            } else {
              store.gift_codes.push({ code: args[0], amount: args[1], description: args[2] })
            }
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('DELETE FROM gift_codes')) {
            store.gift_codes = store.gift_codes.filter((g) => g.code !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('INSERT INTO sessions')) {
            store.sessions.push({ token: args[0], user_id: args[1], created_at: args[2] })
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('DELETE FROM sessions')) {
            store.sessions = store.sessions.filter((s) => s.token !== args[0])
            persist()
            return { changes: 1 }
          }
          if (sql.startsWith('INSERT INTO users')) {
            const id = ++store.counters.users
            store.users.push({
              id,
              uid: args[0],
              name: args[1],
              phone: args[2],
              password_hash: args[3],
              withdraw_password_hash: null,
              vip_level: 0,
              balance: 50.0,
              recharge_total: 0,
              total_income: 50.0,
              today_income: 0,
              refer_code: args[4],
              referred_by: args[5],
              language: 'English',
              avatar: '/images/avatar.jpg',
              last_power_at: null,
              created_at: args[6],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('INSERT INTO bound_wallets')) {
            const id = ++store.counters.bound_wallets
            store.bound_wallets.push({
              id,
              user_id: args[0],
              wallet_type: args[1],
              account_address: args[2],
              created_at: args[3],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('INSERT INTO deposits')) {
            const id = ++store.counters.deposits
            store.deposits.push({
              id,
              user_id: args[0],
              amount: args[1],
              currency: args[2],
              display_amount: args[3],
              method: args[4],
              channel: args[5],
              status: 'Pending',
              created_at: args[6],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('INSERT INTO withdrawals')) {
            const id = ++store.counters.withdrawals
            store.withdrawals.push({
              id,
              user_id: args[0],
              amount: args[1],
              fee: args[2],
              net_amount: args[3],
              currency: args[4],
              display_amount: args[5],
              method: args[6],
              target_address: args[7],
              status: 'Pending',
              created_at: args[8],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('INSERT INTO user_records')) {
            const id = ++store.counters.user_records
            store.user_records.push({
              id,
              user_id: args[0],
              title: args[1],
              category: args[2],
              amount: args[3],
              created_at: args[4],
            })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('INSERT INTO gift_redemptions')) {
            const id = ++store.counters.gift_redemptions
            store.gift_redemptions.push({ id, user_id: args[0], code: args[1], created_at: args[2] })
            persist()
            return { lastInsertRowid: id, changes: 1 }
          }
          if (sql.startsWith('UPDATE users SET balance = ROUND(balance - ?, 2)')) {
            const u = store.users.find((row) => row.id === args[1])
            if (u) u.balance = round2(u.balance - args[0])
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET balance = ROUND(balance + ?, 2), total_income = ROUND(total_income + ?, 2), today_income = ROUND(today_income + ?, 2), last_power_at = ?')) {
            const u = store.users.find((row) => row.id === args[4])
            if (u) {
              u.balance = round2(u.balance + args[0])
              u.total_income = round2(u.total_income + args[1])
              u.today_income = round2(u.today_income + args[2])
              u.last_power_at = args[3]
            }
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET balance = ROUND(balance + ?, 2), total_income = ROUND(total_income + ?, 2), today_income = ROUND(today_income + ?, 2) WHERE id = ?')) {
            const u = store.users.find((row) => row.id === args[3])
            if (u) {
              u.balance = round2(u.balance + args[0])
              u.total_income = round2(u.total_income + args[1])
              u.today_income = round2(u.today_income + args[2])
            }
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET vip_level = ?')) {
            const u = store.users.find((row) => row.id === args[3])
            if (u) {
              u.vip_level = args[0]
              u.balance = round2(u.balance + args[1])
              u.total_income = round2(u.total_income + args[2])
            }
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET password_hash = ?')) {
            const u = store.users.find((row) => row.id === args[1])
            if (u) u.password_hash = args[0]
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET withdraw_password_hash = ?')) {
            const u = store.users.find((row) => row.id === args[1])
            if (u) u.withdraw_password_hash = args[0]
            persist()
            return { changes: u ? 1 : 0 }
          }
          if (sql.startsWith('UPDATE users SET language = ?')) {
            const u = store.users.find((row) => row.id === args[1])
            if (u) u.language = args[0]
            persist()
            return { changes: u ? 1 : 0 }
          }
          return { changes: 0 }
        },
      }
    },
  }
}

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      admin_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_methods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      method TEXT NOT NULL,
      label TEXT NOT NULL,
      account_value TEXT NOT NULL,
      channel TEXT NOT NULL DEFAULT 'sendmoney',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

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
  const seed = createInitialStore()

  if (db.prepare('SELECT COUNT(*) as count FROM admins').get().count === 0) {
    const insertAdmin = db.prepare('INSERT INTO admins (username, password_hash, updated_at) VALUES (?, ?, ?)')
    for (const a of seed.admins) {
      insertAdmin.run(a.username, a.password_hash, a.updated_at)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM payment_methods').get().count === 0) {
    const insertPM = db.prepare(
      'INSERT INTO payment_methods (method, label, account_value, channel, is_active, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    for (const p of seed.payment_methods) {
      insertPM.run(p.method, p.label, p.account_value, p.channel, p.is_active, p.created_at)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM site_settings').get().count === 0) {
    const insertSetting = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)')
    for (const s of seed.site_settings) {
      insertSetting.run(s.key, s.value)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM equipment_plans').get().count === 0) {
    const insertPlan = db.prepare(`
      INSERT INTO equipment_plans (level, name, daily_income, cash_pledge, upgrade_bonus, image)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    for (const p of seed.equipment_plans) {
      insertPlan.run(p.level, p.name, p.daily_income, p.cash_pledge, p.upgrade_bonus, p.image)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM notices').get().count === 0) {
    const insertNotice = db.prepare('INSERT INTO notices (title, body, created_at) VALUES (?, ?, ?)')
    for (const n of seed.notices) {
      insertNotice.run(n.title, n.body, n.created_at)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM gift_codes').get().count === 0) {
    const insertGift = db.prepare('INSERT INTO gift_codes (code, amount, description) VALUES (?, ?, ?)')
    for (const g of seed.gift_codes) {
      insertGift.run(g.code, g.amount, g.description)
    }
  }

  if (db.prepare('SELECT COUNT(*) as count FROM users').get().count === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (
        uid, name, phone, password_hash, withdraw_password_hash,
        vip_level, balance, recharge_total, total_income, today_income,
        refer_code, referred_by, language, avatar, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    let sumonId = 1
    for (const u of seed.users) {
      const res = insertUser.run(
        u.uid,
        u.name,
        u.phone,
        u.password_hash,
        u.withdraw_password_hash,
        u.vip_level,
        u.balance,
        u.recharge_total,
        u.total_income,
        u.today_income,
        u.refer_code,
        u.referred_by,
        u.language,
        u.avatar,
        u.created_at
      )
      if (u.phone === '01783148871') sumonId = Number(res.lastInsertRowid)
    }

    for (const w of seed.bound_wallets) {
      db.prepare('INSERT INTO bound_wallets (user_id, wallet_type, account_address, created_at) VALUES (?, ?, ?, ?)').run(
        sumonId,
        w.wallet_type,
        w.account_address,
        w.created_at
      )
    }

    const insertDeposit = db.prepare(`
      INSERT INTO deposits (user_id, amount, currency, display_amount, method, channel, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const d of seed.deposits) {
      insertDeposit.run(sumonId, d.amount, d.currency, d.display_amount, d.method, d.channel, d.status, d.created_at)
    }

    const insertWithdraw = db.prepare(`
      INSERT INTO withdrawals (user_id, amount, fee, net_amount, currency, display_amount, method, target_address, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    for (const w of seed.withdrawals) {
      insertWithdraw.run(
        sumonId,
        w.amount,
        w.fee,
        w.net_amount,
        w.currency,
        w.display_amount,
        w.method,
        w.target_address,
        w.status,
        w.created_at
      )
    }

    const insertRecord = db.prepare(`
      INSERT INTO user_records (user_id, title, category, amount, created_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    for (const r of seed.user_records) {
      insertRecord.run(sumonId, r.title, r.category, r.amount, r.created_at)
    }
  }
}

export function getSiteConfig(db) {
  const settingsRows = db.prepare('SELECT key, value FROM site_settings').all()
  const settings = {}
  for (const s of DEFAULT_SETTINGS) settings[s.key] = s.value
  for (const row of settingsRows) settings[row.key] = row.value

  const paymentMethods = db
    .prepare('SELECT * FROM payment_methods WHERE is_active = 1 ORDER BY id ASC')
    .all()
    .map((row) => ({ ...row }))

  return { settings, paymentMethods }
}

export function getDb() {
  if (globalThis.__jexoDb) return globalThis.__jexoDb
  if (dbInstance) return dbInstance

  const DatabaseSync = tryLoadNodeSqlite()
  if (DatabaseSync) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
      }
      const db = new DatabaseSync(DB_PATH)
      initSchema(db)
      seedDatabase(db)
      dbInstance = db
      globalThis.__jexoDb = db
      return db
    } catch (err) {
      console.warn('SQLite init failed, switching to fallback store:', err?.message)
    }
  }

  dbInstance = createJsonFallbackDb()
  globalThis.__jexoDb = dbInstance
  return dbInstance
}
