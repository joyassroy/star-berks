export function getRequestInfo(req) {
  try {
    const fwd = req.headers.get('x-forwarded-for') || ''
    const ip =
      req.headers.get('cf-connecting-ip') ||
      req.headers.get('x-real-ip') ||
      (fwd ? fwd.split(',')[0].trim() : '') ||
      'unknown'

    const ua = String(req.headers.get('user-agent') || '')
    const device = parseDevice(ua)
    return { ip: String(ip).slice(0, 64), device, userAgent: ua.slice(0, 220) }
  } catch {
    return { ip: 'unknown', device: 'Unknown Device', userAgent: '' }
  }
}

export function parseDevice(ua = '') {
  const s = String(ua)
  if (!s) return 'Unknown'
  let os = 'Other'
  if (/android/i.test(s)) os = 'Android'
  else if (/iphone/i.test(s)) os = 'iPhone'
  else if (/ipad/i.test(s)) os = 'iPad'
  else if (/windows/i.test(s)) os = 'Windows'
  else if (/mac os|macintosh/i.test(s)) os = 'Mac'
  else if (/linux/i.test(s)) os = 'Linux'

  let browser = 'Browser'
  if (/edg\//i.test(s)) browser = 'Edge'
  else if (/opr\//i.test(s) || /opera/i.test(s)) browser = 'Opera'
  else if (/chrome|crios/i.test(s)) browser = 'Chrome'
  else if (/safari/i.test(s)) browser = 'Safari'
  else if (/firefox|fxios/i.test(s)) browser = 'Firefox'

  return `${os} · ${browser}`
}

export function getDhakaDate(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date)
  } catch {
    return date.toISOString().slice(0, 10)
  }
}
