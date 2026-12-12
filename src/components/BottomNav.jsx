import React from 'react';
import { Home, ScanSearch, CircleDollarSign, User } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Əsas', icon: Home },
  { id: 'scan', label: 'Skan', icon: ScanSearch },
  { id: 'subscription', label: 'Abunəlik', icon: CircleDollarSign },
  { id: 'profile', label: 'Hesabım', icon: User },
];

export default function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      aria-label="Əsas naviqasiya"
      className="sticky bottom-0 z-30 w-full bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-3 py-2 flex items-center justify-around shadow-[0_-4px_20px_rgba(15,23,42,0.05)]"
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`flex flex-col items-center justify-center gap-1 py-1 px-3 rounded-2xl transition-all duration-200 cursor-pointer ${
              isActive
                ? 'text-[#0D9488] bg-teal-50/90 font-semibold scale-[1.02]'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
            <span className="text-[11px] leading-none">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
