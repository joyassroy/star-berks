import { NextResponse } from 'next/server'
import { getSuperAdminSession } from '@/lib/superAdminAuth'
import { getMongoDb, getSiteConfig, stripMongoId, round2 } from '@/lib/mongo'
import { getDhakaDate, getRequestInfo } from '@/lib/requestInfo'

export async function GET(req) {
  const { ip } = getRequestInfo(req)
  const admin = await getSuperAdminSession(ip)
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const db = await getMongoDb()
  const [
    rawUsers,
    rawDeposits,
    rawWithdrawals,
    rawLoginLogs,
    rawDaily,
    rawClicks,
    rawAuditLogs,
    config,
  ] = await Promise.all([
    db.collection('users').find({}).sort({ id: -1 }).toArray(),
    db.collection('deposits').find({ status: 'Success' }).sort({ id: -1 }).toArray(),
    db.collection('withdrawals').find({ status: 'Completed' }).sort({ id: -1 }).toArray(),
    db.collection('login_logs').find({}).sort({ id: -1 }).limit(300).toArray(),
    db.collection('analytics_daily').find({}).sort({ date: -1 }).limit(30).toArray(),
    db.collection('analytics_clicks').find({}).sort({ count: -1 }).limit(40).toArray(),
    db.collection('audit_logs').find({}).sort({ id: -1 }).limit(200).toArray(),
    getSiteConfig(db),
  ])

  const rate = Number(config.settings.usdt_rate || 127)
  const userMap = new Map(rawUsers.map((u) => [Number(u.id), u]))

  const acceptedDeposits = rawDeposits.map((d) => {
    const u = userMap.get(Number(d.user_id))
    const bdtValue = d.currency === 'USD' ? Number(d.amount) * rate : Number(d.amount)
    return {
      ...stripMongoId(d),
      user_name: u?.name || 'User',
      user_phone: u?.phone || '',
      bdt_value: round2(bdtValue),
    }
  })

  const confirmedWithdrawals = rawWithdrawals.map((w) => {
    const u = userMap.get(Number(w.user_id))
    const bdtValue = w.currency === 'USD' ? Number(w.amount) * rate : Number(w.amount)
    return {
      ...stripMongoId(w),
      user_name: u?.name || 'User',
      user_phone: u?.phone || '',
      bdt_value: round2(bdtValue),
    }
  })

  const users = rawUsers.map((u) => ({
    id: u.id,
    uid: u.uid,
    name: u.name,
    phone: u.phone,
    vip_level: u.vip_level,
    balance: u.balance,
    signup_ip: u.signup_ip || 'N/A',
    last_ip: u.last_ip || 'N/A',
    last_device: u.last_device || 'N/A',
    created_at: u.created_at,
  }))

  const ipSet = new Set()
  for (const u of users) {
    if (u.last_ip && u.last_ip !== 'N/A') ipSet.add(u.last_ip)
    if (u.signup_ip && u.signup_ip !== 'N/A') ipSet.add(u.signup_ip)
  }
  for (const l of rawLoginLogs) {
    if (l.ip && l.ip !== 'unknown') ipSet.add(l.ip)
  }

  const today = getDhakaDate()
  const todayStats = rawDaily.find((d) => d.date === today) || { date: today, visits: 0, clicks: 0, unique_ips: [] }

  const dailyStats = rawDaily.map((d) => ({
    date: d.date,
    visits: Number(d.visits || 0),
    clicks: Number(d.clicks || 0),
    uniqueIps: Array.isArray(d.unique_ips) ? d.unique_ips.length : 0,
  }))

  return NextResponse.json({
    admin: { ...admin, currentIp: ip },
    summary: {
      totalAcceptedDepositBDT: round2(acceptedDeposits.reduce((s, d) => s + Number(d.bdt_value || 0), 0)),
      acceptedDepositCount: acceptedDeposits.length,
      totalConfirmedWithdrawBDT: round2(confirmedWithdrawals.reduce((s, w) => s + Number(w.bdt_value || 0), 0)),
      confirmedWithdrawCount: confirmedWithdrawals.length,
      totalUsers: users.length,
      uniqueIps: ipSet.size,
      todayVisits: Number(todayStats.visits || 0),
      todayClicks: Number(todayStats.clicks || 0),
      todayUniqueIps: Array.isArray(todayStats.unique_ips) ? todayStats.unique_ips.length : 0,
      totalVisits: dailyStats.reduce((s, d) => s + d.visits, 0),
      totalClicks: dailyStats.reduce((s, d) => s + d.clicks, 0),
    },
    acceptedDeposits,
    confirmedWithdrawals,
    users,
    loginLogs: rawLoginLogs.map(stripMongoId),
    dailyStats,
    topClicks: rawClicks.map(stripMongoId),
    auditLogs: rawAuditLogs.map(stripMongoId),
    settings: config.settings,
  })
}
