import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb, maskAddress } from './db'

export const SESSION_COOKIE = 'jexo_session'

function getSecret() {
  return process.env.SESSION_SECRET || 'jexo-green-energy-user-hmac-secret-v1'
}

function signPayload(payloadBase64) {
  return crypto.createHmac('sha256', getSecret()).update(payloadBase64).digest('base64url')
}

export function createSession(userId) {
  const payload = {
    id: Number(userId),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = signPayload(encoded)
  return `${encoded}.${sig}`
}

export function deleteSession() {
  // Stateless signed cookie: cleared via res.cookies.delete()
}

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

  const db = getDb()
  const row = db
    .prepare(
      `SELECT id, uid, name, phone, vip_level, balance, recharge_total,
              total_income, today_income, refer_code, referred_by,
              language, avatar, last_power_at, created_at,
              (CASE WHEN withdraw_password_hash IS NOT NULL THEN 1 ELSE 0 END) AS has_withdraw_password
       FROM users
       WHERE id = ?`
    )
    .get(payload.id)

  if (!row) return null

  const wallet = db
    .prepare('SELECT id, wallet_type, account_address, created_at FROM bound_wallets WHERE user_id = ?')
    .get(row.id)

  return {
    ...row,
    hasWithdrawPassword: Boolean(row.has_withdraw_password),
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
