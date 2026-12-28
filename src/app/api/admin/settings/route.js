import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/adminAuth'
import { getSuperAdminSession } from '@/lib/superAdminAuth'
import { getMongoDb, logAdminAudit } from '@/lib/mongo'

const ALLOWED_KEYS = [
  'telegram_support',
  'telegram_group',
  'whatsapp_support',
  'support_note',
  'usdt_rate',
  'withdraw_fee_percent',
  'withdraw_min_bdt',
  'withdraw_min_usdt',
  'withdraw_hours',
  'withdraw_time_enabled',
  'withdraw_start_hour',
  'withdraw_end_hour',
  'show_home_categories',
  'home_banner_enabled',
  'home_banner_title',
  'home_banner_text',
  'gift_hint_enabled',
  'gift_hint_text',
  'reg_bonus_enabled',
  'reg_bonus_amount',
  'home_notice_enabled',
  'home_notice_title',
  'home_notice_body',
  'img_login_hero',
  'img_register_hero',
  'img_home_hero',
  'img_start_power',
  'img_account_bg',
  'img_cat_solar',
  'img_cat_wind',
  'img_cat_clean',
  'img_cat_green',
  'img_cat_renewable',
  'img_cat_sustainable',
  'img_about_grid_1',
  'img_about_grid_2',
  'img_about_grid_3',
  'img_about_grid_4',
  'img_about_history',
  'img_about_wind',
  'img_about_solar',
  'img_about_hydro',
  'img_about_dist',
]

export async function PATCH(req) {
  const admin = (await getSuperAdminSession()) || (await getAdminSession())
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const db = await getMongoDb()

    const updatedKeys = []
    for (const key of ALLOWED_KEYS) {
      if (body[key] !== undefined) {
        await db.collection('site_settings').updateOne(
          { key },
          { $set: { key, value: String(body[key]).trim() } },
          { upsert: true }
        )
        updatedKeys.push(key)
      }
    }

    if (updatedKeys.length > 0) {
      await logAdminAudit(db, {
        adminUsername: admin.username,
        action: 'SETTINGS_UPDATED',
        target: `${updatedKeys.length} setting(s)`,
        details: updatedKeys.join(', '),
      })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Settings update error:', err)
    return NextResponse.json({ error: 'Failed to save settings.' }, { status: 500 })
  }
}
