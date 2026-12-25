export const TRANSLATIONS = {
  English: {
    home: 'Home',
    machine: 'Machine',
    work: 'Work',
    record: 'Record',
    account: 'Account',
    myAccount: 'My Account',
    balance: 'Balance',
    recharge: 'Recharge',
    totalIncome: 'Total Income',
    withdraw: 'Withdraw',
    share: 'Share',
    faq: 'F&Q',
    totalBalance: 'Total balance',
    todayIncome: 'Today income',
    wallet: 'Wallet',
    deposit: 'Deposit',
    inviteFriend: 'Invite Friend',
    myTeam: 'My Team',
    depositHistory: 'Deposit History',
    withdrawHistory: 'Withdraw History',
    gifts: 'Gifts',
    changeLoginPwd: 'Change login Password',
    setWithdrawPwd: 'Set Withdrawal Password',
    language: 'Language',
    downloadApp: 'Download App',
    customerService: 'Customer Service',
    notice: 'Notice',
    aboutUs: 'About us',
    logout: 'Log out',
    startPower: 'Start power',
    equipment: 'Equipment',
  },
  বাংলা: {
    home: 'হোম',
    machine: 'মেশিন',
    work: 'কাজ',
    record: 'রেকর্ড',
    account: 'অ্যাকাউন্ট',
    myAccount: 'আমার অ্যাকাউন্ট',
    balance: 'ব্যালেন্স',
    recharge: 'রিচার্জ',
    totalIncome: 'মোট আয়',
    withdraw: 'উত্তোলন',
    share: 'শেয়ার',
    faq: 'প্রশ্নোত্তর',
    totalBalance: 'মোট ব্যালেন্স',
    todayIncome: 'আজকের আয়',
    wallet: 'ওয়ালেট',
    deposit: 'ডিপোজিট',
    inviteFriend: 'বন্ধুকে আমন্ত্রণ',
    myTeam: 'আমার টিম',
    depositHistory: 'ডিপোজিট হিস্টোরি',
    withdrawHistory: 'উত্তোলন হিস্টোরি',
    gifts: 'গিফটস',
    changeLoginPwd: 'লগইন পাসওয়ার্ড পরিবর্তন',
    setWithdrawPwd: 'উত্তোলন পাসওয়ার্ড সেট',
    language: 'ভাষা',
    downloadApp: 'অ্যাপ ডাউনলোড',
    customerService: 'কাস্টমার সার্ভিস',
    notice: 'নোটিশ',
    aboutUs: 'আমাদের সম্পর্কে',
    logout: 'লগ আউট',
    startPower: 'স্টার্ট পাওয়ার',
    equipment: 'ইকুইপমেন্ট',
  },
}

export function t(lang, key) {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.English[key] || key
}

export function formatBDT(value) {
  return Number(value || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export function normalizePhone(raw, countryCode = '+880') {
  const digits = String(raw || '').replace(/\D/g, '')
  if (!digits) return ''
  // Keep Bangladesh numbers backward-compatible with seeded 01XXXXXXXXX format
  if (countryCode === '+880') {
    if (digits.startsWith('880') && digits.length >= 12) return '0' + digits.slice(3)
    if (digits.length === 10 && digits.startsWith('1')) return '0' + digits
    return digits
  }
  const ccDigits = String(countryCode || '').replace(/\D/g, '')
  if (digits.startsWith(ccDigits) && digits.length > ccDigits.length + 5) {
    return `${countryCode}${digits.slice(ccDigits.length)}`
  }
  return `${countryCode}${digits}`
}
