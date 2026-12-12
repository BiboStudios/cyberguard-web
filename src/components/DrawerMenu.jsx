import React from 'react';
import {
  X,
  ShieldAlert,
  Lock,
  Github,
  ExternalLink,
  CheckCircle2,
  Clock,
  LogOut,
} from 'lucide-react';
import CyberGuardLogo from './CyberGuardLogo';

export default function DrawerMenu({
  isOpen,
  onClose,
  user,
  autoLockEnabled,
  onToggleAutoLock,
  onOpenAdmin,
  onLockNow,
  onLogout,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-[82%] max-w-[320px] h-full bg-white shadow-2xl flex flex-col justify-between overflow-y-auto">
        <div>
          {/* Header */}
          <div className="p-5 bg-gradient-to-br from-[#14B8A6] to-[#0D9488] text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-white/95 rounded-xl px-2.5 py-1">
                <CyberGuardLogo size="sm" />
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition cursor-pointer"
                aria-label="Menyunu bağla"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {user && (
              <div className="mt-2">
                <p className="text-sm font-bold truncate">{user.name}</p>
                <p className="text-xs text-teal-100 truncate">{user.email}</p>
                <div className="mt-2 inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Cari Plan: {user.plan || 'Pulsuz'}</span>
                </div>
              </div>
            )}
          </div>

          {/* Menu Items */}
          <div className="p-4 space-y-2">
            <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              İdarəetmə və Təhlükəsizlik
            </p>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdmin();
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 transition text-left cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-[#9333EA] text-white">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold leading-snug">
                  Ödəniş və Təhlükəsizlik Admin Paneli
                </p>
                <p className="text-[11px] text-purple-700/80">
                  Loglar, tariflər və ödənişlər
                </p>
              </div>
            </button>

            {/* Auto-lock Toggle */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-teal-100 text-[#0D9488]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Avto-Kilid (2 dəq)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Hərəkətsizlikdə kilidlə
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleAutoLock}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                  autoLockEnabled ? 'bg-[#14B8A6]' : 'bg-slate-300'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    autoLockEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Lock Screen Now */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onLockNow();
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-100 text-slate-700 transition text-left cursor-pointer"
            >
              <div className="p-2 rounded-xl bg-slate-200 text-slate-700">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold">Sessiyanı İndi Kilidlə</p>
                <p className="text-[11px] text-slate-500">Ani ekran müdafiəsi</p>
              </div>
            </button>

            <div className="pt-2 border-t border-slate-100">
              <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Açıq Mənbə Kod
              </p>
              <a
                href="https://github.com/BiboStudios/cyberguard-web"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition"
              >
                <div className="flex items-center gap-2.5">
                  <Github className="w-4 h-4 text-teal-400" />
                  <div>
                    <p className="text-xs font-bold">GitHub Repozitoriyası</p>
                    <p className="text-[10px] text-slate-400">Source Code • cyberguard-web</p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLogout();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-red-50 text-[#EF4444] hover:bg-red-100 font-semibold text-xs transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Hesabdan Çıxış</span>
          </button>
          <p className="text-center text-[10px] text-slate-400 mt-3">
            CyberGuard Enterprise v1.0 • SHA-256 Qorunan
          </p>
        </div>
      </aside>
    </div>
  );
}
