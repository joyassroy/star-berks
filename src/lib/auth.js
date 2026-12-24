import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getDb, formatTimestamp, maskAddress } from './db'

export const SESSION_COOKIE = 'jexo_session'

export function createSession(userId) {
  const db = getDb()
  const token = crypto.randomBytes(32).toString('hex')
  db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)').run(
    token,
    userId,
    formatTimestamp()
  )
  return token
}

export function deleteSession(token) {
  if (!token) return
  const db = getDb()
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
}

export async function getSessionUser() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null

  const db = getDb()
  const row = db
    .prepare(
      `SELECT u.id, u.uid, u.name, u.phone, u.vip_level, u.balance, u.recharge_total,
              u.total_income, u.today_income, u.refer_code, u.referred_by,
              u.language, u.avatar, u.last_power_at, u.created_at,
              (CASE WHEN u.withdraw_password_hash IS NOT NULL THEN 1 ELSE 0 END) AS has_withdraw_password
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .get(token)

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
