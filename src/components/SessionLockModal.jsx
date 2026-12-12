import React, { useState } from 'react';
import { Lock, Fingerprint, AlertCircle, LogOut } from 'lucide-react';
import { sha256 } from '../utils/security';

export default function SessionLockModal({
  isOpen,
  user,
  onUnlock,
  onLogout,
}) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen || !user) return null;

  const handleUnlock = async (e) => {
    e.preventDefault();
    const hash = await sha256(password);
    if (hash === user.passwordHash) {
      setPassword('');
      setError('');
      onUnlock('Şifrə ilə');
    } else {
      setError('Şifrə yanlışdır.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-md" />

      <div className="relative z-10 w-full max-w-[360px] bg-white rounded-[24px] p-6 shadow-2xl border border-slate-100 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-[#EF4444] flex items-center justify-center mb-3">
          <Lock className="w-7 h-7" />
        </div>

        <h3 className="text-base font-extrabold text-slate-900">
          Sessiya təhlükəsizlik səbəbindən kilidləndi
        </h3>
        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
          <span className="font-semibold text-slate-700">{user.name}</span>, davam etmək üçün şifrənizi daxil edin.
        </p>

        <form onSubmit={handleUnlock} className="mt-4 space-y-3 text-left">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Şifrənizi daxil edin"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#14B8A6] focus:ring-2 focus:ring-[#14B8A6]/20 outline-none"
          />

          {error && (
            <div className="flex items-center gap-1.5 text-xs text-[#EF4444] bg-red-50 p-2 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white font-bold text-sm shadow-md shadow-teal-500/20 cursor-pointer"
          >
            Kilidi Aç
          </button>
        </form>

        {user.simaEnabled && (
          <button
            type="button"
            onClick={() => onUnlock('Sima İmza ilə')}
            className="mt-2.5 w-full py-2.5 rounded-xl bg-[#9333EA] hover:bg-purple-700 text-white font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Fingerprint className="w-4 h-4" />
            <span>Sima İmza ilə Kilidi Aç</span>
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#EF4444] font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Digər hesabla daxil ol</span>
        </button>
      </div>
    </div>
  );
}
