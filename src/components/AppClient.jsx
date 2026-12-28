'use client'

import React, { useState, useCallback, useEffect } from 'react'
import AuthScreen from './screens/AuthScreen'
import HomeScreen from './screens/HomeScreen'
import StartPowerScreen from './screens/StartPowerScreen'
import EquipmentScreen from './screens/EquipmentScreen'
import AccountScreen from './screens/AccountScreen'
import DepositScreen from './screens/DepositScreen'
import WalletScreen from './screens/WalletScreen'
import WithdrawScreen from './screens/WithdrawScreen'
import DepositHistoryScreen from './screens/DepositHistoryScreen'
import WithdrawHistoryScreen from './screens/WithdrawHistoryScreen'
import RecordScreen from './screens/RecordScreen'
import TeamScreen from './screens/TeamScreen'
import FaqScreen from './screens/FaqScreen'
import AboutScreen from './screens/AboutScreen'
import AccountModals from './AccountModals'
import HomeNoticeModal from './HomeNoticeModal'
import BottomNav from './BottomNav'
import Toast from './Toast'
import { SupportFloatButton } from './BrandAssets'

export default function AppClient({
  initialUser,
  initialPlans = [],
  initialNotices = [],
  initialSettings = {},
  initialPaymentMethods = [],
  initialFaqs = [],
}) {
  const [user, setUser] = useState(initialUser)
  const [plans, setPlans] = useState(initialPlans)
  const [notices, setNotices] = useState(initialNotices)
  const [settings, setSettings] = useState(initialSettings)
  const [paymentMethods, setPaymentMethods] = useState(initialPaymentMethods)
  const [faqs, setFaqs] = useState(initialFaqs)
  const [screen, setScreen] = useState('home')
  const [modal, setModal] = useState(null)
  const [homeNoticeOpen, setHomeNoticeOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const [installPrompt, setInstallPrompt] = useState(null)

  const homeNoticeEnabled = String(settings.home_notice_enabled ?? '1') === '1'
  const homeNoticeBody = String(settings.home_notice_body || '').trim()

  useEffect(() => {
    if (user && screen === 'home' && homeNoticeEnabled && homeNoticeBody) {
      setHomeNoticeOpen(true)
    } else if (screen !== 'home') {
      setHomeNoticeOpen(false)
    }
  }, [user, screen, homeNoticeEnabled, homeNoticeBody])

  const handleNavigate = useCallback(
    (nextScreen) => {
      setScreen(nextScreen)
      if (nextScreen === 'home' && homeNoticeEnabled && homeNoticeBody) {
        setHomeNoticeOpen(true)
      }
    },
    [homeNoticeEnabled, homeNoticeBody]
  )

  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const onInstalled = () => {
      setInstallPrompt(null)
      setToast({ message: 'EDP Hydropower app installed!', type: 'success' })
      setTimeout(() => setToast(null), 3000)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 3200)
  }, [])

  const handleInstallApp = useCallback(async () => {
    if (typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches) {
      showToast('App is already installed on your device!')
      return
    }
    if (installPrompt) {
      try {
        installPrompt.prompt()
        const choice = await installPrompt.userChoice
        if (choice?.outcome === 'accepted') {
          showToast('Installing EDP Hydropower app...')
          setInstallPrompt(null)
        }
        return
      } catch {
        // Fall through to manual guide modal
      }
    }
    setModal('install')
  }, [installPrompt, showToast])

  const refreshMe = useCallback(async () => {
    const res = await fetch('/api/me', { cache: 'no-store' })
    const data = await res.json()
    setUser(data.user || null)
    if (data.plans) setPlans(data.plans)
    if (data.notices) setNotices(data.notices)
    if (data.settings) setSettings(data.settings)
    if (data.paymentMethods) setPaymentMethods(data.paymentMethods)
    if (data.faqs) setFaqs(data.faqs)
  }, [])

  // Auto-verify session when user returns to app or switches tabs (forces instant logout after admin password reset)
  useEffect(() => {
    if (!user) return
    const checkSession = () => {
      if (document.visibilityState === 'visible') {
        refreshMe().catch(() => {})
      }
    }
    window.addEventListener('focus', checkSession)
    document.addEventListener('visibilitychange', checkSession)
    return () => {
      window.removeEventListener('focus', checkSession)
      document.removeEventListener('visibilitychange', checkSession)
    }
  }, [user, refreshMe])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    setScreen('home')
    showToast('Logged out successfully.', 'success')
  }

  if (!user) {
    return (
      <>
        <Toast toast={toast} onClose={() => setToast(null)} />
        <AuthScreen initialMode="login" settings={settings} onSuccess={refreshMe} showToast={showToast} />
      </>
    )
  }

  const lang = user.language || 'বাংলা'
  const showBottomNav = screen !== 'deposit'
  const navActive =
    screen === 'home'
      ? 'home'
      : screen === 'equipment'
      ? 'equipment'
      : screen === 'power'
      ? 'power'
      : screen === 'record'
      ? 'record'
      : screen === 'account' ||
        screen === 'deposit-history' ||
        screen === 'withdraw-history' ||
        screen === 'wallet' ||
        screen === 'team' ||
        screen === 'about'
      ? 'account'
      : screen === 'faq'
      ? 'home'
      : 'home'

  const workColor = 'blue'
  const accountLabel = screen === 'deposit-history' ? 'myAccount' : 'account'

  return (
    <div className="flex-1 flex flex-col min-h-dvh relative">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {screen === 'home' && (
        <HomeScreen user={user} settings={settings} onNavigate={handleNavigate} onOpenModal={setModal} />
      )}

      {screen === 'power' && (
        <StartPowerScreen
          user={user}
          plans={plans}
          settings={settings}
          onBack={() => setScreen('home')}
          onRefresh={refreshMe}
          showToast={showToast}
          onOpenSupport={() => setModal('support')}
        />
      )}

      {screen === 'equipment' && (
        <EquipmentScreen
          user={user}
          plans={plans}
          onBack={() => setScreen('home')}
          onRefresh={refreshMe}
          showToast={showToast}
        />
      )}

      {screen === 'account' && (
        <AccountScreen
          user={user}
          settings={settings}
          onNavigate={setScreen}
          onOpenModal={setModal}
          onInstallApp={handleInstallApp}
          onRefresh={refreshMe}
          onLogout={handleLogout}
          showToast={showToast}
        />
      )}

      {screen === 'deposit' && (
        <DepositScreen
          user={user}
          settings={settings}
          paymentMethods={paymentMethods}
          onBack={() => setScreen('home')}
          onRefresh={refreshMe}
          onSuccessHistory={() => setScreen('deposit-history')}
          showToast={showToast}
        />
      )}

      {screen === 'wallet' && (
        <WalletScreen
          user={user}
          lang={lang}
          onBack={() => setScreen('account')}
          onRefresh={refreshMe}
          showToast={showToast}
          onOpenSupport={() => setModal('support')}
        />
      )}

      {screen === 'withdraw' && (
        <WithdrawScreen
          user={user}
          lang={lang}
          settings={settings}
          onBack={() => setScreen('home')}
          onNavigate={setScreen}
          onRefresh={refreshMe}
          onSuccessHistory={() => setScreen('withdraw-history')}
          showToast={showToast}
          onOpenSupport={() => setModal('support')}
        />
      )}

      {screen === 'deposit-history' && (
        <DepositHistoryScreen
          lang={lang}
          onBack={() => setScreen('account')}
          onOpenSupport={() => setModal('support')}
        />
      )}

      {screen === 'withdraw-history' && (
        <WithdrawHistoryScreen
          lang={lang}
          onBack={() => setScreen('account')}
          onOpenSupport={() => setModal('support')}
        />
      )}

      {screen === 'record' && (
        <RecordScreen lang={lang} onBack={() => setScreen('account')} />
      )}

      {screen === 'team' && (
        <TeamScreen lang={lang} onBack={() => setScreen('account')} />
      )}

      {screen === 'faq' && (
        <FaqScreen lang={lang} faqs={faqs} onBack={() => setScreen('home')} />
      )}

      {screen === 'about' && (
        <AboutScreen lang={lang} settings={settings} onBack={() => setScreen('account')} />
      )}

      <SupportFloatButton onClick={() => setModal('support')} />

      {showBottomNav && (
        <BottomNav
          active={navActive}
          onNavigate={handleNavigate}
          lang={lang}
          workColor={workColor}
          accountLabel={accountLabel}
        />
      )}

      <AccountModals
        modal={modal}
        user={user}
        notices={notices}
        settings={settings}
        onClose={() => setModal(null)}
        onRefresh={refreshMe}
        showToast={showToast}
      />

      <HomeNoticeModal
        open={homeNoticeOpen}
        title={settings.home_notice_title || 'Notice'}
        body={homeNoticeBody}
        onClose={() => setHomeNoticeOpen(false)}
      />
    </div>
  )
}
