import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, ShieldCheck, AlertTriangle } from 'lucide-react';
import { sanitizeInput } from '../utils/security';

const QUICK_PROMPTS = [
  'Saxta profil tapılsa nə etməliyəm?',
  'ETX-ə müraciət necə işləyir?',
  'Sima İmza nədir?',
  'Güclü şifrə qaydaları hansılardır?',
];

function generateAIResponse(query) {
  const q = query.toLowerCase();
  if (q.includes('saxta') || q.includes('profil') || q.includes('hesab')) {
    return 'Saxta hesab aşkarlandıqda "Onlayn Skan" bölməsindən "Saxta Hesab Tapılması"nı başladın. Nəticədə görünən keçidlər üçün "Sil və şikayət et" və ya rəsmi "ETX tərəfindən silinmə üçün müraciət" düyməsini sıxın.';
  }
  if (q.includes('etx') || q.includes('müraciət')) {
    return 'ETX (Elektron Təhlükəsizlik Xidməti) müraciəti vasitəsilə icazəsiz yayılan foto, video və saxta profillərin rəsmi qaydada bloklanması və silinməsi üçün hüquqi sorğu göndərilir.';
  }
  if (q.includes('sima') || q.includes('imza')) {
    return 'Sima İmza — biometrik və rəqəmsal identifikasiya sistemidir. Hesabım bölməsindən aktivləşdirərək şifrə yazmadan təhlükəsiz şəkildə daxil ola bilərsiniz.';
  }
  if (q.includes('şifrə') || q.includes('parol')) {
    return 'Güclü şifrə minimum 8 simvoldan ibarət olmalı, ən azı 1 böyük hərf, 1 rəqəm və 1 xüsusi simvol (!@#$%) daxil etməlidir. CyberGuard bütün şifrələri SHA-256 ilə şifrələyir.';
  }
  if (q.includes('ödəniş') || q.includes('abunəlik') || q.includes('kart')) {
    return 'Bütün ödənişlər 256-bit SSL şifrələməsi və Luhn alqoritmi yoxlanışı ilə qorunur. Kart nömrəniz sistemdə tam saxlanılmır, yalnız maskalanmış son 4 rəqəm göstərilir.';
  }
  return 'CyberGuard AI olaraq rəqəmsal təhlükəsizliyiniz üçün buradayam. Onlayn skan, saxta profillərin silinməsi, 2FA qorunması və ya ETX müraciəti barədə sualınızı yaza bilərsiniz.';
}

export default function AIAssistantModal({ isOpen, onClose, onXSSDetected }) {
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Salam! Mən CyberGuard AI köməkçisiyəm. Rəqəmsal təhlükəsizliyiniz, icazəsiz paylaşımlar və ya hesab qorunması barədə nə öyrənmək istərdiniz?',
    },
  ]);
  const [input, setInput] = useState('');
  const [xssWarn, setXssWarn] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = (textToSend) => {
    const raw = typeof textToSend === 'string' ? textToSend : input;
    if (!raw.trim()) return;

    const { sanitized, hasThreat } = sanitizeInput(raw);
    if (hasThreat) {
      setXssWarn(true);
      onXSSDetected?.('AI Köməkçi sorğusu');
      setInput('');
      return;
    }

    setXssWarn(false);
    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: sanitized };
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      sender: 'ai',
      text: generateAIResponse(sanitized),
    };
    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (typeof textToSend !== 'string') setInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full sm:max-w-[400px] h-[78vh] sm:h-[560px] bg-white rounded-t-[26px] sm:rounded-[24px] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">CyberGuard AI</h3>
              <p className="text-[11px] text-purple-100 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Kiber-Təhlükəsizlik Məsləhətçisi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/15 hover:bg-white/25 transition cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                  m.sender === 'user'
                    ? 'bg-[#9333EA] text-white rounded-br-sm'
                    : 'bg-white text-slate-700 border border-slate-100 rounded-bl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handleSend(p)}
              className="shrink-0 text-[11px] font-medium px-2.5 py-1.5 rounded-full bg-purple-50 text-purple-700 hover:bg-purple-100 transition cursor-pointer"
            >
              {p}
            </button>
          ))}
        </div>

        {xssWarn && (
          <div className="mx-3 mb-1 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-[#EF4444] text-[11px] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Təhlükəli HTML/Script kodu aşkarlandı və bloklandı!</span>
          </div>
        )}

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Sualınızı yazın..."
            className="flex-1 text-xs bg-slate-100 rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-[#9333EA]/40"
          />
          <button
            type="submit"
            className="p-2.5 rounded-xl bg-[#9333EA] hover:bg-purple-700 text-white transition cursor-pointer"
            aria-label="Göndər"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
