import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getMongoDb, maskAddress } from './mongo'

export const SESSION_COOKIE = 'jexo_session'

function getSecret() {
  return process.env.SESSION_SECRET || 'jexo-green-energy-user-hmac-secret-v1'
}

function signPayload(payloadBase64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadBase64).digest('base64url')
}

export function createSession(userId, tokenVersion = 0) {
  const payload = {
    id: Number(userId),
    tv: Number(tokenVersion || 0),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayload(encoded)
  return `${encoded}.${sig}`
}

export function deleteSession() {}

function verifyUserToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  if (!encoded || !sig) return null

  const expected = signPayload(encoded)
  const sigBuf = Buffer.from(sig, 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    if (!payload?.id || !payload?.exp || Date.now() > payload.exp) return null
    return payload
  } catch {
    return null
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  const payload = verifyUserToken(token)
  if (!payload) return null

  const db = await getMongoDb()
  const row = await db.collection('users').findOne({ id: Number(payload.id) })
  if (!row) return null

  // Invalidate old sessions immediately when admin (or user) changes login password
  if (Number(payload.tv || 0) !== Number(row.token_version || 0)) {
    return null
  }

  const wallet = await db.collection('bound_wallets').findOne({ user_id: Number(row.id) })

  const ownedVips =
    Array.isArray(row.owned_vips) && row.owned_vips.length > 0
      ? [...new Set(row.owned_vips.map(Number).filter((n) => n > 0))].sort((a, b) => a - b)
      : Number(row.vip_level || 0) > 0
      ? [Number(row.vip_level)]
      : []

  return {
    id: row.id,
    uid: row.uid,
    name: row.name,
    phone: row.phone,
    vip_level: row.vip_level,
    owned_vips: ownedVips,
    balance: row.balance,
    recharge_total: row.recharge_total,
    total_income: row.total_income,
    today_income: row.today_income,
    refer_code: row.refer_code,
    referred_by: row.referred_by || null,
    language: row.language || 'বাংলা',
    avatar: row.avatar || '/images/avatar.jpg',
    last_power_at: row.last_power_at || null,
    last_power_date: row.last_power_date || null,
    created_at: row.created_at,
    hasWithdrawPassword: Boolean(row.withdraw_password_hash),
    boundWallet: wallet
      ? {
          id: wallet.id,
          walletType: wallet.wallet_type,
          accountAddress: wallet.account_address,
          maskedAddress: maskAddress(wallet.account_address, wallet.wallet_type),
          createdAt: wallet.created_at,
        }
      : null,
  }
}

export function formatMoneyBDT(val) {
  const n = Number(val || 0)
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
