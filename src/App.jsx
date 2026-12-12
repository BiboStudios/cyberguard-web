import React, { useState, useEffect, useCallback } from 'react';
import { Menu, Bell, ShieldCheck, Smartphone, LayoutDashboard } from 'lucide-react';
import CyberGuardLogo from './components/CyberGuardLogo';
import BottomNav from './components/BottomNav';
import DrawerMenu from './components/DrawerMenu';
import NotificationDrawer from './components/NotificationDrawer';
import AIAssistantModal from './components/AIAssistantModal';
import TwoFactorModal from './components/TwoFactorModal';
import SessionLockModal from './components/SessionLockModal';
import AdminLoginGate from './components/AdminLoginGate';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
import ProfilePage from './pages/ProfilePage';
import SubscriptionPage from './pages/SubscriptionPage';
import ScanPage from './pages/ScanPage';
import AdminPanel from './pages/AdminPanel';

import { generateOTP } from './utils/security';
import {
  initStorage,
  getSession,
  setSession,
  clearSession,
  findUserById,
  getPlans,
  getTransactions,
  getNotifications,
  markAllNotificationsRead,
  getAutoLockEnabled,
  setAutoLockEnabled,
  recordAuditLog,
  updateSessionActivity,
  getAdminSession,
  setAdminSession,
} from './utils/storage';

const INACTIVITY_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutes

export default function App() {
  const [ready, setReady] = useState(false);
  const [viewMode, setViewMode] = useState('user'); // 'user' | 'admin'
  const [authScreen, setAuthScreen] = useState('login'); // 'login' | 'register'
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'scan' | 'subscription' | 'profile'
  const [currentUser, setCurrentUser] = useState(null);

  const [plans, setPlans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  // 2FA state
  const [pending2FAUser, setPending2FAUser] = useState(null);
  const [pending2FAMethod, setPending2FAMethod] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // Session Auto-Lock state
  const [autoLockEnabled, setAutoLockState] = useState(true);
  const [isSessionLocked, setIsSessionLocked] = useState(false);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  useEffect(() => {
    (async () => {
      await initStorage();
      const session = getSession();
      if (session?.userId) {
        const user = findUserById(session.userId);
        if (user) setCurrentUser(user);
      }
      setPlans(getPlans());
      setTransactions(getTransactions());
      setNotifications(getNotifications());
      setAutoLockState(getAutoLockEnabled());
      setIsAdminAuth(getAdminSession());
      setReady(true);
    })();
  }, []);

  // Inactivity timer
  useEffect(() => {
    if (!currentUser || !autoLockEnabled || isSessionLocked) return;

    let timer;
    const resetTimer = () => {
      updateSessionActivity();
      clearTimeout(timer);
      timer = setTimeout(() => {
        setIsSessionLocked(true);
        recordAuditLog({
          type: 'Sessiya Avto-Kilidləndi',
          severity: 'info',
          userEmail: currentUser.email,
          userName: currentUser.name,
          details: '2 dəqiqəlik hərəkətsizlik səbəbindən sessiya kilidləndi.',
        });
      }, INACTIVITY_TIMEOUT_MS);
    };

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [currentUser, autoLockEnabled, isSessionLocked]);

  const completeLogin = useCallback((user, method) => {
    setSession(user.id);
    setCurrentUser(user);
    setActiveTab('home');
    setIsSessionLocked(false);
    recordAuditLog({
      type: 'Uğurlu Giriş',
      severity: 'success',
      userEmail: user.email,
      userName: user.name,
      details: `Hesaba daxil oldu (${method}).`,
    });
  }, []);

  const handleLoginAttemptSuccess = (user, method) => {
    if (user.twoFactorEnabled) {
      const code = generateOTP();
      setOtpCode(code);
      setPending2FAUser(user);
      setPending2FAMethod(method);
      return;
    }
    completeLogin(user, method);
  };

  const handle2FAVerified = () => {
    if (!pending2FAUser) return;
    recordAuditLog({
      type: '2FA Təsdiqləndi',
      severity: 'success',
      userEmail: pending2FAUser.email,
      userName: pending2FAUser.name,
      details: '6 rəqəmli 2FA təsdiq kodu uğurla yoxlanıldı.',
    });
    completeLogin(pending2FAUser, `${pending2FAMethod} + 2FA`);
    setPending2FAUser(null);
    setOtpCode('');
  };

  const handleLogout = () => {
    if (currentUser) {
      recordAuditLog({
        type: 'Çıxış Edildi',
        severity: 'info',
        userEmail: currentUser.email,
        userName: currentUser.name,
        details: 'İstifadəçi sessiyanı sonlandırdı.',
      });
    }
    clearSession();
    setCurrentUser(null);
    setIsSessionLocked(false);
    setAuthScreen('login');
  };

  const handleToggleAutoLock = () => {
    const next = !autoLockEnabled;
    setAutoLockState(next);
    setAutoLockEnabled(next);
  };

  const handleOpenNotifications = () => {
    setNotifications(getNotifications());
    setNotifOpen(true);
  };

  const handleMarkAllRead = () => {
    setNotifications(markAllNotificationsRead());
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] text-slate-600 text-sm font-semibold">
        CyberGuard yüklənir...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 md:py-5 md:px-4 flex flex-col items-center">
      {/* Desktop Mode-Switcher Bar */}
      <div className="hidden md:flex items-center justify-between w-full max-w-5xl mb-4 px-4 py-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3">
          <CyberGuardLogo size="sm" />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-[#0D9488]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Enterprise SHA-256 Müdafiə
          </span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setViewMode('user')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'user'
                ? 'bg-white text-[#0D9488] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>İstifadəçi Görünüşü</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('admin')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              viewMode === 'admin'
                ? 'bg-white text-[#9333EA] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Admin Panel</span>
          </button>
        </div>
      </div>

      {/* ADMIN PANEL VIEW */}
      {viewMode === 'admin' ? (
        <div className="w-full max-w-5xl rounded-none md:rounded-[28px] overflow-hidden shadow-xl border border-slate-200/80 bg-[#F8FAFC]">
          {isAdminAuth ? (
            <AdminPanel
              plans={plans}
              onPlansChange={setPlans}
              transactions={transactions}
              onTransactionsChange={setTransactions}
              onBackToUser={() => setViewMode('user')}
              onAdminLogout={() => {
                setAdminSession(false);
                setIsAdminAuth(false);
                recordAuditLog({
                  type: 'Admin Çıxış Etdi',
                  severity: 'info',
                  userEmail: 'admin@cyberguard.az',
                  userName: 'BiboStudios',
                  details: 'Administrator Admin Paneldən çıxış etdi.',
                });
              }}
            />
          ) : (
            <AdminLoginGate
              onAuthenticated={() => {
                setAdminSession(true);
                setIsAdminAuth(true);
              }}
              onBackToUser={() => setViewMode('user')}
            />
          )}
        </div>
      ) : (
        /* MOBILE VIEWPORT FRAME ON DESKTOP, FULL-SCREEN ON MOBILE */
        <div className="relative w-full min-h-screen md:min-h-0 md:w-[410px] md:h-[750px] md:max-h-[calc(100vh-105px)] bg-[#F8FAFC] md:rounded-[38px] md:border-[8px] md:border-slate-900 md:shadow-2xl flex flex-col overflow-hidden">
          {!currentUser ? (
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {authScreen === 'login' ? (
                <LoginPage
                  onLoginSuccess={handleLoginAttemptSuccess}
                  onGoRegister={() => setAuthScreen('register')}
                />
              ) : (
                <RegisterPage
                  onRegisterSuccess={(newUser) => completeLogin(newUser, 'Qeydiyyat')}
                  onGoLogin={() => setAuthScreen('login')}
                />
              )}
            </div>
          ) : (
            <>
              {/* Logged-in Top Bar */}
              <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/70 px-4 py-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-xl hover:bg-slate-100 text-slate-700 transition cursor-pointer"
                  aria-label="Menyu"
                >
                  <Menu className="w-5 h-5" />
                </button>

                <CyberGuardLogo size="sm" />

                <button
                  type="button"
                  onClick={handleOpenNotifications}
                  className="relative p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-500 transition cursor-pointer"
                  aria-label="Bildirişlər"
                >
                  <Bell className="w-5 h-5 fill-amber-400 text-amber-500" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
                  )}
                </button>
              </header>

              {/* Active Screen Content */}
              <main className="flex-1 overflow-y-auto no-scrollbar">
                {activeTab === 'home' && (
                  <HomePage
                    user={currentUser}
                    onNavigate={setActiveTab}
                    onOpenAI={() => setAiOpen(true)}
                  />
                )}
                {activeTab === 'scan' && (
                  <ScanPage
                    user={currentUser}
                    onBackHome={() => setActiveTab('home')}
                  />
                )}
                {activeTab === 'subscription' && (
                  <SubscriptionPage
                    user={currentUser}
                    plans={plans}
                    onUserUpdate={setCurrentUser}
                    onTransactionAdded={setTransactions}
                  />
                )}
                {activeTab === 'profile' && (
                  <ProfilePage
                    user={currentUser}
                    onUserUpdate={setCurrentUser}
                    onLogout={handleLogout}
                  />
                )}
              </main>

              {/* Persistent Bottom Navigation */}
              <BottomNav activeTab={activeTab} onChange={setActiveTab} />
            </>
          )}
        </div>
      )}

      {/* Drawers & Modals */}
      <DrawerMenu
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        user={currentUser}
        autoLockEnabled={autoLockEnabled}
        onToggleAutoLock={handleToggleAutoLock}
        onOpenAdmin={() => setViewMode('admin')}
        onLockNow={() => setIsSessionLocked(true)}
        onLogout={handleLogout}
      />

      <NotificationDrawer
        isOpen={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
      />

      <AIAssistantModal
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        onXSSDetected={(source) =>
          recordAuditLog({
            type: 'XSS Cəhdi Bloklandı',
            severity: 'danger',
            userEmail: currentUser?.email,
            userName: currentUser?.name,
            details: `${source} daxilində zərərli HTML/Script kodu bloklandı.`,
          })
        }
      />

      <TwoFactorModal
        isOpen={Boolean(pending2FAUser)}
        otpCode={otpCode}
        userEmail={pending2FAUser?.email}
        onVerify={handle2FAVerified}
        onCancel={() => {
          setPending2FAUser(null);
          setOtpCode('');
        }}
      />

      <SessionLockModal
        isOpen={isSessionLocked}
        user={currentUser}
        onUnlock={(method) => {
          setIsSessionLocked(false);
          recordAuditLog({
            type: 'Sessiya Kilidi Açıldı',
            severity: 'info',
            userEmail: currentUser?.email,
            userName: currentUser?.name,
            details: `Kilidlənmiş sessiya açıldı (${method}).`,
          });
        }}
        onLogout={handleLogout}
      />
    </div>
  );
}
