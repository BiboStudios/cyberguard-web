import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function CyberGuardLogo({ size = 'md', showText = true }) {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <div className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#14B8A6] to-[#0D9488] p-1.5 shadow-sm shadow-teal-500/30">
        <ShieldCheck className={`${iconSizes[size]} text-white`} strokeWidth={2.2} />
      </div>
      {showText && (
        <span className={`${textSizes[size]} font-extrabold tracking-tight text-slate-900`}>
          Cyber<span className="text-[#0D9488]">Guard</span>
        </span>
      )}
    </div>
  );
}
