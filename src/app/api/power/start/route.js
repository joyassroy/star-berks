import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth'
import { getDb, formatTimestamp } from '@/lib/db'

export async function POST() {
  try {
    const user = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const db = getDb()
    const dbUser = db
      .prepare('SELECT vip_level, last_power_at FROM users WHERE id = ?')
      .get(user.id)

    const now = new Date()
    const todayStr = now.toISOString().slice(0, 10)
    if (dbUser.last_power_at && dbUser.last_power_at.slice(0, 10) === todayStr) {
      return NextResponse.json(
        { error: 'Today power session is already completed. Come back tomorrow!' },
        { status: 400 }
      )
    }

    let reward = 0.67
    if (dbUser.vip_level > 0) {
      const plan = db
        .prepare('SELECT daily_income FROM equipment_plans WHERE level = ?')
        .get(dbUser.vip_level)
      if (plan) reward = plan.daily_income
    }

    const timestamp = formatTimestamp(now)
    db.prepare(
      `UPDATE users
       SET balance = ROUND(balance + ?, 2),
           total_income = ROUND(total_income + ?, 2),
           today_income = ROUND(today_income + ?, 2),
           last_power_at = ?
       WHERE id = ?`
    ).run(reward, reward, reward, timestamp, user.id)

    db.prepare(
      'INSERT INTO user_records (user_id, title, category, amount, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(user.id, `Start Power Reward (VIP${dbUser.vip_level})`, 'Power', reward, timestamp)

    return NextResponse.json({ ok: true, reward })
  } catch (err) {
    console.error('Start power error:', err)
    return NextResponse.json({ error: 'Failed to start power.' }, { status: 500 })
  }
}
