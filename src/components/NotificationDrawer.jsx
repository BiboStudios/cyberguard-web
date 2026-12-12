import React from 'react';
import { X, Bell, ShieldCheck, AlertTriangle, CheckCheck } from 'lucide-react';

export default function NotificationDrawer({
  isOpen,
  onClose,
  notifications,
  onMarkAllRead,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-[380px] bg-white rounded-[22px] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3.5 bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-300" />
            <h3 className="text-sm font-bold">Təhlükəsizlik Bildirişləri</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-[11px] bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full flex items-center gap-1 transition cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Oxundu</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/20 transition cursor-pointer"
              aria-label="Bağla"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              Yeni bildiriş yoxdur.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 flex gap-3 ${
                  n.read ? 'bg-white' : 'bg-teal-50/40'
                }`}
              >
                <div
                  className={`mt-0.5 p-2 rounded-xl h-fit ${
                    n.type === 'alert'
                      ? 'bg-red-100 text-[#EF4444]'
                      : 'bg-teal-100 text-[#0D9488]'
                  }`}
                >
                  {n.type === 'alert' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {n.title}
                    </p>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-[#14B8A6] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
