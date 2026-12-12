import React, { useState, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Fingerprint,
  AlertTriangle,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import CyberGuardLogo from '../components/CyberGuardLogo';
import { sha256, sanitizeInput } from '../utils/security';
import {
  findUserByEmail,
  getLockoutState,
  recordFailedAttempt,
  resetAttempts,
  recordAuditLog,
  getUsers,
} from '../utils/storage';

export default function LoginPage({ onLoginSuccess, onGoRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [lockState, setLockState] = useState({
    isLocked: false,
    remainingSec: 0,
    count: 0,
    remainingAttempts: 5,
  });

  // Sync lockout timer every second
  useEffect(() => {
    const check = () => {
      const state = getLockoutState(email || 'device_default');
      setLockState(state);
    };
    check();
    const interval = setInterval(check, 1000);
    return () => clearInterval(interval);
  }, [email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const { sanitized: cleanEmail, hasThreat } = sanitizeInput(email);
    if (hasThreat) {
      recordAuditLog({
        type: 'XSS Cəhdi Bloklandı',
        severity: 'danger',
        userEmail: cleanEmail || 'Naməlum',
        userName: 'Giriş Forması',
        details: 'Daxil Ol formasında zərərli HTML/Script kodu aşkarlandı və bloklandı.',
      });
      setError('Təhlükəsizlik xəbərdarlığı: Zərərli kod daxil etmək qadağandır!');
      return;
    }

    const currentLock = getLockoutState(cleanEmail || 'device_default');
    if (currentLock.isLocked) {
      setLockState(currentLock);
      return;
    }

    if (!cleanEmail || !password) {
      setError('Zəhmət olmasa E-Poçt və Şifrə xanalarını doldurun.');
      return;
    }

    const user = findUserByEmail(cleanEmail);
    const inputHash = await sha256(password);

    if (!user || user.passwordHash !== inputHash) {
      const nextLock = recordFailedAttempt(cleanEmail || 'device_default');
      setLockState(nextLock);

      recordAuditLog({
        type: nextLock.isLocked ? 'Brute-Force Bloklanması' : 'Uğursuz Giriş Cəhdi',
        severity: 'danger',
        userEmail: cleanEmail,
        userName: user ? user.name : 'Naməlum',
        details: nextLock.isLocked
          ? `5 ardıcıl uğursuz cəhd səbəbindən hesab 60 saniyəlik bloklandı (${cleanEmail}).`
          : `Yanlış şifrə/e-poçt cəhdi. Qalan cəhd: ${nextLock.remainingAttempts}/5`,
      });

      if (!nextLock.isLocked) {
        setError(
          `Şifrə və ya e-poçt yanlışdır. Qalan cəhd sayı: ${nextLock.remainingAttempts}/5`
        );
      }
      return;
    }

    // Success
    resetAttempts(cleanEmail || 'device_default');
    onLoginSuccess(user, 'Şifrə ilə');
  };

  const handleSimaLogin = () => {
    setError('');
    const { sanitized: cleanEmail } = sanitizeInput(email);
    const targetUser = cleanEmail
      ? findUserByEmail(cleanEmail)
      : getUsers().find((u) => u.simaEnabled);

    if (!targetUser) {
      setError(
        cleanEmail
          ? 'Bu e-poçt üzrə hesab tapılmadı.'
          : 'Sima İmza aktiv olan hesab tapılmadı. Əvvəlcə daxil olub Hesabım bölməsindən aktivləşdirin.'
      );
      return;
    }

    if (!targetUser.simaEnabled) {
      setError(
        'Bu hesabda Sima İmza aktiv deyil. Şifrə ilə daxil olub Hesabım bölməsindən aktivləşdirin.'
      );
      return;
    }

    const currentLock = getLockoutState(targetUser.email);
    if (currentLock.isLocked) {
      setLockState(currentLock);
      return;
    }

    resetAttempts(targetUser.email);
    onLoginSuccess(targetUser, 'Sima İmza ilə');
  };

  const fillDemo = () => {
    setEmail('istifadeci123@gmail.com');
    setPassword('Password123!');
    setError('');
  };

  return (
    <div className="min-h-full flex flex-col justify-between p-6 bg-[#F8FAFC]">
      <div className="pt-4">
        <div className="flex flex-col items-center text-center mb-7">
          <CyberGuardLogo size="lg" showText={false} />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
            Xoş Gəlmisiniz
          </h1>
          <p className="mt-1 text-xs text-slate-500 font-medium">
            Qorunan hesabınıza daxil olun
          </p>
        </div>

        {/* Brute-Force 60s Lockout Banner */}
        {lockState.isLocked && (
          <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-[#EF4444] shadow-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs font-bold leading-snug">
                  Çox sayda uğursuz cəhd! Təhlükəsizlik məqsədilə giriş 60 saniyəlik bloklandı ({lockState.remainingSec}s...)
                </p>
                <div className="mt-2 h-1.5 w-full bg-red-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#EF4444] transition-all duration-1000"
                    style={{ width: `${(lockState.remainingSec / 60) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              E-Poçt
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="istifadeci123@gmail.com"
                disabled={lockState.isLocked}
                className="w-full pl-10 pr-4 py-3 text-sm bg-white rounded-2xl border border-slate-200 focus:border-[#14B8A6] focus:ring-2 focus:ring-[#14B8A6]/20 outline-none transition disabled:opacity-60"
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
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={lockState.isLocked}
                className="w-full pl-10 pr-11 py-3 text-sm bg-white rounded-2xl border border-slate-200 focus:border-[#14B8A6] focus:ring-2 focus:ring-[#14B8A6]/20 outline-none transition disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                aria-label="Şifrəni göstər/gizlət"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && !lockState.isLocked && (
            <div className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 border border-red-200 text-[#EF4444] text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={lockState.isLocked}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-teal-500/25 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Daxil ol
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-medium text-slate-400">və ya</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleSimaLogin}
          disabled={lockState.isLocked}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
        >
          <Fingerprint className="w-5 h-5" />
          <span>Sima imza ilə daxil ol</span>
        </button>

        {/* Demo Account Helper */}
        <button
          type="button"
          onClick={fillDemo}
          className="mt-4 w-full py-2.5 px-3 rounded-2xl bg-teal-50/80 border border-teal-200/70 text-[#0D9488] text-[11px] font-semibold flex items-center justify-center gap-1.5 hover:bg-teal-100/70 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Demo hesabı doldur (istifadeci123@gmail.com)</span>
        </button>
      </div>

      <div className="pt-6 pb-2 text-center">
        <button
          type="button"
          onClick={onGoRegister}
          className="text-xs font-medium text-slate-600 hover:text-[#0D9488] transition cursor-pointer"
        >
          Hesabınız yoxdur?{' '}
          <span className="font-bold text-[#0D9488] underline underline-offset-2">
            Qeydiyyatdan keçin
          </span>
        </button>
      </div>
    </div>
  );
}
