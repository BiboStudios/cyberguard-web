import React, { useState } from 'react';
import {
  Star,
  Lock,
  CreditCard,
  X,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import {
  luhnValidate,
  formatCardNumber,
  maskCard,
  sanitizeInput,
} from '../utils/security';
import {
  updateUser,
  addTransaction,
  recordAuditLog,
  addNotification,
} from '../utils/storage';

export default function SubscriptionPage({
  user,
  plans,
  onUserUpdate,
  onTransactionAdded,
}) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [holderName, setHolderName] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const activePlans = plans.filter((p) => p.active);

  const openCheckout = (plan) => {
    setSelectedPlan(plan);
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setHolderName(user?.name || '');
    setError('');
  };

  const handleExpiryChange = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    setError('');

    const { sanitized: cleanHolder, hasThreat } = sanitizeInput(holderName);
    if (hasThreat) {
      recordAuditLog({
        type: 'XSS Cəhdi Bloklandı',
        severity: 'danger',
        userEmail: user.email,
        userName: user.name,
        details: 'Ödəniş formasında zərərli HTML/Script kodu bloklandı.',
      });
      setError('Təhlükəsizlik xəbərdarlığı: Zərərli kod daxil etmək qadağandır!');
      return;
    }

    if (!luhnValidate(cardNumber)) {
      setError(
        'Kart nömrəsi Luhn alqoritmi yoxlanışından keçmədi. Düzgün kart nömrəsi daxil edin (məs: 4242 4242 4242 4242).'
      );
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setError('Bitmə tarixini MM/İİ formatında daxil edin.');
      return;
    }

    if (!/^\d{3,4}$/.test(cvv)) {
      setError('CVV kodu 3 və ya 4 rəqəmdən ibarət olmalıdır.');
      return;
    }

    if (!cleanHolder || cleanHolder.length < 2) {
      setError('Kart sahibinin adını daxil edin.');
      return;
    }

    const masked = maskCard(cardNumber);
    const tx = {
      id: `TXN-${Math.floor(10000 + Math.random() * 90000)}`,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      maskedCard: masked,
      amount: Number(selectedPlan.price),
      date: new Date().toISOString(),
      status: 'Uğurlu',
    };

    const updatedUser = updateUser(user.id, { plan: selectedPlan.name });
    onUserUpdate(updatedUser);

    const updatedTx = addTransaction(tx);
    onTransactionAdded?.(updatedTx);

    recordAuditLog({
      type: 'Ödəniş Tamamlandı',
      severity: 'success',
      userEmail: user.email,
      userName: user.name,
      details: `${selectedPlan.name} (${selectedPlan.price} ₼) ödənildi. Kart: ${masked}`,
    });

    addNotification({
      title: 'Abunəlik Aktivləşdirildi',
      message: `${selectedPlan.name} planınız aktivdir. Kart: ${masked}`,
      type: 'security',
    });

    setSuccessMsg(
      `${selectedPlan.name} uğurla aktivləşdirildi! (${masked})`
    );
    setSelectedPlan(null);
  };

  return (
    <div className="p-5 space-y-4 pb-10">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Premium Abunəlik
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Cari planınız:{' '}
          <span className="font-bold text-[#0D9488]">{user?.plan || 'Pulsuz'}</span>
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#22C55E] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="space-y-4">
        {activePlans.map((plan) => {
          const isLavender = plan.variant === 'lavender';
          return (
            <div
              key={plan.id}
              className={`relative overflow-hidden rounded-[22px] p-5 shadow-lg transition ${
                isLavender
                  ? 'bg-gradient-to-br from-[#F3E8FF] to-[#E9D5FF] text-slate-900 border border-purple-200 shadow-purple-500/10'
                  : 'bg-gradient-to-br from-[#14B8A6] to-[#0D9488] text-white shadow-teal-600/20'
              }`}
            >
              {/* Top-left 40% Red Ribbon/Badge */}
              {plan.discountBadge && (
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#EF4444] text-white text-[11px] font-extrabold shadow-md">
                  {plan.discountBadge}
                </div>
              )}

              {/* Top-left Gold Star */}
              {plan.hasStar && (
                <div className="absolute top-3 left-3 w-7 h-7 rounded-full bg-amber-400/20 border border-amber-300/60 flex items-center justify-center">
                  <Star className="w-4 h-4 text-amber-300 fill-amber-300" />
                </div>
              )}

              <div className={plan.discountBadge || plan.hasStar ? 'pt-6' : ''}>
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-extrabold">{plan.name}</h2>
                  <div className="text-right">
                    <span className="text-2xl font-black">
                      {Number(plan.price).toFixed(2)} {plan.currency || '₼'}
                    </span>
                    <span
                      className={`block text-[10px] font-medium ${
                        isLavender ? 'text-purple-700' : 'text-teal-100'
                      }`}
                    >
                      / {plan.periodLabel}
                    </span>
                  </div>
                </div>

                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    isLavender ? 'text-slate-700' : 'text-teal-50'
                  }`}
                >
                  {plan.description}
                </p>

                <button
                  type="button"
                  onClick={() => openCheckout(plan)}
                  className="mt-4 w-full py-3 rounded-2xl bg-[#9333EA] hover:bg-purple-700 text-white font-bold text-sm shadow-md shadow-purple-600/25 transition cursor-pointer"
                >
                  İndi Al
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Encrypted Payment Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setSelectedPlan(null)}
          />

          <div className="relative z-10 w-full sm:max-w-[400px] bg-white rounded-t-[26px] sm:rounded-[24px] p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#0D9488] text-[11px] font-bold">
                <Lock className="w-3.5 h-3.5" />
                <span>256-bit SSL Şifrəli Ödəniş</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {selectedPlan.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  Luhn alqoritmi ilə qorunan ödəniş
                </p>
              </div>
              <p className="text-base font-extrabold text-[#0D9488]">
                {Number(selectedPlan.price).toFixed(2)} ₼
              </p>
            </div>

            <form onSubmit={handleConfirmPayment} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kart Nömrəsi
                </label>
                <div className="relative">
                  <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="4242 4242 4242 4242"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bitmə Tarixi
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={expiry}
                    onChange={(e) => handleExpiryChange(e.target.value)}
                    placeholder="12/28"
                    maxLength={5}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    CVV
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="•••"
                    maxLength={4}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kart Sahibinin Adı
                </label>
                <input
                  type="text"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="AD SOYAD"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 p-2.5 rounded-xl bg-red-50 border border-red-200 text-[#EF4444] text-xs">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white font-bold text-sm shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Ödənişi Təsdiqlə</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
