import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowLeft,
} from 'lucide-react';
import { sha256, sanitizeInput } from '../utils/security';
import {
  ADMIN_USERNAME,
  ADMIN_PASSWORD_HASH,
  getLockoutState,
  recordFailedAttempt,
  resetAttempts,
  recordAuditLog,
} from '../utils/storage';

const ADMIN_LOCK_KEY = 'admin_panel_gate';

export default function AdminLoginGate({ onAuthenticated, onBackToUser }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [lockState, setLockState] = useState({
    isLocked: false,
    remainingSec: 0,
    count: 0,
    remainingAttempts: 5,
  });

  useEffect(() => {
    const check = () => setLockState(getLockoutState(ADMIN_LOCK_KEY));
    check();
    const timer = setInterval(check, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { sanitized: cleanUsername, hasThreat } = sanitizeInput(username);
    if (hasThreat) {
      recordAuditLog({
        type: 'XSS Cəhdi Bloklandı',
        severity: 'danger',
        userEmail: 'admin-gate',
        userName: 'Admin Girişi',
        details: 'Admin Panel giriş formasında zərərli HTML/Script kodu bloklandı.',
      });
      setError('Təhlükəsizlik xəbərdarlığı: Zərərli kod daxil etmək qadağandır!');
      return;
    }

    const currentLock = getLockoutState(ADMIN_LOCK_KEY);
    if (currentLock.isLocked) {
      setLockState(currentLock);
      return;
    }

    if (!cleanUsername || !password) {
      setError('Zəhmət olmasa İstifadəçi adı və Şifrə xanalarını doldurun.');
      return;
    }

    const inputHash = await sha256(password);
    if (cleanUsername !== ADMIN_USERNAME || inputHash !== ADMIN_PASSWORD_HASH) {
      const nextLock = recordFailedAttempt(ADMIN_LOCK_KEY);
      setLockState(nextLock);

      recordAuditLog({
        type: nextLock.isLocked
          ? 'Admin Brute-Force Bloklanması'
          : 'Uğursuz Admin Girişi',
        severity: 'danger',
        userEmail: 'admin-gate',
        userName: cleanUsername || 'Naməlum',
        details: nextLock.isLocked
          ? 'Admin Panelinə 5 ardıcıl uğursuz giriş cəhdi — 60 saniyəlik bloklandı.'
          : `Admin Panelinə yanlış giriş cəhdi. Qalan cəhd: ${nextLock.remainingAttempts}/5`,
      });

      if (!nextLock.isLocked) {
        setError(
          `İstifadəçi adı və ya şifrə yanlışdır. Qalan cəhd sayı: ${nextLock.remainingAttempts}/5`
        );
      }
      return;
    }

    resetAttempts(ADMIN_LOCK_KEY);
    recordAuditLog({
      type: 'Admin Panelə Giriş',
      severity: 'success',
      userEmail: 'admin@cyberguard.az',
      userName: ADMIN_USERNAME,
      details: 'Administrator uğurla autentifikasiya olundu.',
    });
    onAuthenticated();
  };

  return (
    <div className="min-h-[540px] flex items-center justify-center p-6 bg-[#F8FAFC]">
      <div className="w-full max-w-[380px] bg-white rounded-[24px] p-6 border border-slate-200/80 shadow-xl space-y-5">
        <div className="text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#9333EA] to-[#C084FC] text-white flex items-center justify-center shadow-lg shadow-purple-500/25 mb-3">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-extrabold text-slate-900">
            Admin Panelə Giriş
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Bu bölmə yalnız səlahiyyətli administratorlar üçündür
          </p>
        </div>

        {lockState.isLocked && (
          <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-[#EF4444] text-xs font-bold space-y-2">
            <p>
              Çox sayda uğursuz cəhd! Giriş 60 saniyəlik bloklandı ({lockState.remainingSec}s...)
            </p>
            <div className="h-1.5 w-full bg-red-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#EF4444] transition-all duration-1000"
                style={{ width: `${(lockState.remainingSec / 60) * 100}%` }}
              />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              İstifadəçi adı
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="İstifadəçi adını daxil edin"
                disabled={lockState.isLocked}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#9333EA] focus:ring-2 focus:ring-purple-500/20 outline-none disabled:opacity-60"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Şifrə
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={lockState.isLocked}
                className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#9333EA] focus:ring-2 focus:ring-purple-500/20 outline-none disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Şifrəni göstər/gizlət"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && !lockState.isLocked && (
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[#EF4444] text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={lockState.isLocked}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-purple-500/25 transition disabled:opacity-50 cursor-pointer"
          >
            Admin Panelə Daxil Ol
          </button>
        </form>

        {onBackToUser && (
          <button
            type="button"
            onClick={onBackToUser}
            className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>İstifadəçi Görünüşünə Qayıt</span>
          </button>
        )}
      </div>
    </div>
  );
}
