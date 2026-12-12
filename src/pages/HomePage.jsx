import React from 'react';
import {
  Check,
  ShieldCheck,
  ScanSearch,
  Lock,
  Fingerprint,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function HomePage({ user, onNavigate, onOpenAI }) {
  // Calculate security score dynamically based on user settings
  let score = 85;
  if (user?.twoFactorEnabled) score += 8;
  if (user?.simaEnabled) score += 7;
  if (score > 100) score = 100;

  return (
    <div className="relative p-5 space-y-5 pb-24">
      {/* Main Hero Card */}
      <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#14B8A6] to-[#0D9488] p-6 text-white shadow-xl shadow-teal-600/20">
        {/* Decorative subtle circles */}
        <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -bottom-16 -left-10 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />

        <div className="relative z-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-100">
            Təhlükəsizlik Statusu
          </p>
          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight">
            SİSTEMİNİZ TƏHLÜKƏSİZDİR
          </h1>

          {/* Center Animated Circular Ring */}
          <div className="my-7 flex flex-col items-center justify-center">
            <div className="relative flex items-center justify-center w-36 h-36">
              <div className="absolute inset-0 rounded-full border-4 border-white/25 animate-pulse-ring" />
              <div className="absolute inset-2 rounded-full border-2 border-dashed border-emerald-200/60 animate-radar-spin" />
              <div className="w-24 h-24 rounded-full bg-white shadow-lg flex flex-col items-center justify-center">
                <div className="w-11 h-11 rounded-full bg-emerald-100 flex items-center justify-center mb-1">
                  <Check className="w-7 h-7 text-[#22C55E]" strokeWidth={3} />
                </div>
                <span className="text-[11px] font-extrabold text-[#0D9488]">
                  Aktiv Qoruma
                </span>
              </div>
            </div>
          </div>

          {/* Security Score & Plan Pill Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
              Təhlükəsizlik Səviyyəsi: {score}%
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/25 backdrop-blur-xs text-xs font-bold">
              Cari Plan: {user?.plan || 'Pulsuz'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Security Overview */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-[20px] bg-white border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-teal-50 text-[#0D9488]">
              <Lock className="w-4 h-4" />
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                user?.twoFactorEnabled
                  ? 'bg-emerald-50 text-[#22C55E]'
                  : 'bg-amber-50 text-amber-600'
              }`}
            >
              {user?.twoFactorEnabled ? 'Aktiv' : 'Deaktiv'}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-800">2FA Qoruması</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {user?.twoFactorEnabled ? 'OTP aktivdir' : 'Hesabım-dan aktivləşdirin'}
          </p>
        </div>

        <div className="p-4 rounded-[20px] bg-white border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <div className="p-2 rounded-xl bg-purple-50 text-[#9333EA]">
              <Fingerprint className="w-4 h-4" />
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                user?.simaEnabled
                  ? 'bg-emerald-50 text-[#22C55E]'
                  : 'bg-red-50 text-[#EF4444]'
              }`}
            >
              {user?.simaEnabled ? 'Aktiv' : 'Deaktiv'}
            </span>
          </div>
          <p className="text-xs font-bold text-slate-800">Sima İmza</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {user?.simaEnabled ? 'Biometrik giriş açıqdır' : 'Sürətli giriş bağlıdır'}
          </p>
        </div>
      </div>

      {/* Quick Scan CTA */}
      <button
        type="button"
        onClick={() => onNavigate('scan')}
        className="w-full p-4 rounded-[20px] bg-white border border-slate-100 shadow-xs hover:border-[#14B8A6]/40 transition flex items-center justify-between text-left cursor-pointer group"
      >
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-50 text-[#22C55E]">
            <ScanSearch className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Onlayn Skan Başlat</p>
            <p className="text-xs text-slate-500">
              Foto, video və saxta profilləri yoxlayın
            </p>
          </div>
        </div>
        <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-[#0D9488] group-hover:translate-x-0.5 transition" />
      </button>

      {/* Floating Action Button (FAB) - AI */}
      <button
        type="button"
        onClick={onOpenAI}
        aria-label="CyberGuard AI Köməkçi"
        className="fixed bottom-20 right-5 md:absolute md:bottom-20 md:right-5 z-20 w-14 h-14 rounded-full bg-gradient-to-br from-[#9333EA] to-[#C084FC] text-white font-extrabold text-sm shadow-xl shadow-purple-500/35 flex flex-col items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
      >
        <Sparkles className="w-4 h-4 mb-0.5" />
        <span className="text-[11px] leading-none">AI</span>
      </button>
    </div>
  );
}
