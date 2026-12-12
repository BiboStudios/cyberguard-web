import React, { useState } from 'react';
import { ShieldCheck, MessageSquareCode, X, AlertCircle } from 'lucide-react';

export default function TwoFactorModal({
  isOpen,
  otpCode,
  userEmail,
  onVerify,
  onCancel,
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (code.trim() === otpCode) {
      setError('');
      setCode('');
      onVerify();
    } else {
      setError('Təsdiq kodu yanlışdır. Zəhmət olmasa yenidən yoxlayın.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />

      <div className="relative z-10 w-full max-w-[380px] space-y-3">
        {/* Simulated SMS / Authenticator Banner */}
        <div className="bg-slate-900 text-white rounded-2xl p-3.5 shadow-xl border border-teal-500/40 flex items-start gap-3 animate-bounce">
          <div className="p-2 rounded-xl bg-[#14B8A6]/20 text-[#14B8A6]">
            <MessageSquareCode className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[11px] font-semibold text-teal-300 uppercase tracking-wide">
              Simulyasiya Edilmiş SMS / Authenticator
            </p>
            <p className="text-xs text-slate-200 mt-0.5">
              CyberGuard 2FA təsdiq kodunuz:{' '}
              <span className="font-mono font-extrabold text-sm text-white bg-white/15 px-2 py-0.5 rounded-md">
                {otpCode}
              </span>
            </p>
          </div>
        </div>

        {/* 2FA Card */}
        <div className="bg-white rounded-[22px] p-5 shadow-2xl border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-teal-50 text-[#0D9488]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  2FA İki Mərhələli Təsdiqləmə
                </h3>
                <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                  {userEmail}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-600 mb-4 leading-relaxed">
            Hesabınıza girişi tamamlamaq üçün yuxarıdakı bildirişdə göstərilən 6 rəqəmli təsdiq kodunu daxil edin.
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="w-full text-center tracking-[0.5em] font-mono text-xl font-bold py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] focus:ring-2 focus:ring-[#14B8A6]/20 outline-none"
              autoFocus
            />

            {error && (
              <div className="flex items-center gap-1.5 text-xs text-[#EF4444] bg-red-50 p-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={code.length !== 6}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white font-bold text-sm shadow-md shadow-teal-500/20 disabled:opacity-50 cursor-pointer transition"
            >
              Təsdiqlə və Daxil Ol
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
