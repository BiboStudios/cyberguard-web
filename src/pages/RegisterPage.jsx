import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  AlertTriangle,
  Fingerprint,
  ShieldCheck,
} from 'lucide-react';
import CyberGuardLogo from '../components/CyberGuardLogo';
import {
  sha256,
  sanitizeInput,
  checkPasswordStrength,
} from '../utils/security';
import {
  getUsers,
  saveUsers,
  isNameUnique,
  isEmailUnique,
  recordAuditLog,
  addNotification,
} from '../utils/storage';

export default function RegisterPage({ onRegisterSuccess, onGoLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+994 ');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [simaEnabled, setSimaEnabled] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [error, setError] = useState('');

  const trimmedName = name.trim();
  const nameAvailable = trimmedName.length >= 2 && isNameUnique(trimmedName);
  const nameTaken = trimmedName.length >= 2 && !isNameUnique(trimmedName);

  const trimmedEmail = email.trim();
  const emailTaken = trimmedEmail.length >= 4 && !isEmailUnique(trimmedEmail);

  const strength = checkPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const nameCheck = sanitizeInput(name);
    const emailCheck = sanitizeInput(email);
    const phoneCheck = sanitizeInput(phone);

    if (nameCheck.hasThreat || emailCheck.hasThreat || phoneCheck.hasThreat) {
      recordAuditLog({
        type: 'XSS Cəhdi Bloklandı',
        severity: 'danger',
        userEmail: emailCheck.sanitized || 'Naməlum',
        userName: nameCheck.sanitized || 'Qeydiyyat Forması',
        details: 'Qeydiyyat formasında zərərli HTML/Script kodu aşkarlandı və bloklandı.',
      });
      setError('Təhlükəsizlik xəbərdarlığı: Zərərli HTML və ya script kodu daxil etmək qadağandır!');
      return;
    }

    if (!nameCheck.sanitized || nameCheck.sanitized.length < 2) {
      setError('Zəhmət olmasa Ad və Soyad daxil edin.');
      return;
    }

    if (!isNameUnique(nameCheck.sanitized)) {
      recordAuditLog({
        type: 'Dublikat Ad Bloklandı',
        severity: 'warning',
        userEmail: emailCheck.sanitized,
        userName: nameCheck.sanitized,
        details: `Mövcud adla təkrar qeydiyyat cəhdi bloklandı: "${nameCheck.sanitized}"`,
      });
      setError('Bu ad artıq sistemdə mövcuddur. Zəhmət olmasa fərqli ad seçin.');
      return;
    }

    if (!emailCheck.sanitized || !emailCheck.sanitized.includes('@')) {
      setError('Zəhmət olmasa düzgün E-Poçt ünvanı daxil edin.');
      return;
    }

    if (!isEmailUnique(emailCheck.sanitized)) {
      recordAuditLog({
        type: 'Dublikat E-Poçt Bloklandı',
        severity: 'warning',
        userEmail: emailCheck.sanitized,
        userName: nameCheck.sanitized,
        details: `Mövcud e-poçt ilə təkrar qeydiyyat cəhdi bloklandı: "${emailCheck.sanitized}"`,
      });
      setError('Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib.');
      return;
    }

    if (!strength.isValid) {
      setError('Şifrə təhlükəsizlik tələblərinə cavab vermir (minimum Güclü səviyyə tələb olunur).');
      return;
    }

    if (password !== confirmPassword) {
      setError('Şifrələr uyğun gəlmir.');
      return;
    }

    const passwordHash = await sha256(password);
    const newUser = {
      id: `usr-${Date.now()}`,
      name: nameCheck.sanitized,
      email: emailCheck.sanitized.toLowerCase(),
      phone: phoneCheck.sanitized || '+994 50 000 00 00',
      passwordHash,
      simaEnabled,
      twoFactorEnabled,
      plan: 'Pulsuz',
      createdAt: new Date().toISOString(),
    };

    const users = getUsers();
    saveUsers([...users, newUser]);

    recordAuditLog({
      type: 'Yeni Qeydiyyat',
      severity: 'success',
      userEmail: newUser.email,
      userName: newUser.name,
      details: `Yeni hesab yaradıldı (SHA-256). Sima: ${simaEnabled ? 'Aktiv' : 'Deaktiv'}, 2FA: ${
        twoFactorEnabled ? 'Aktiv' : 'Deaktiv'
      }.`,
    });

    addNotification({
      title: 'CyberGuard-a Xoş Gəldiniz!',
      message: `${newUser.name}, hesabınız SHA-256 şifrələməsi ilə qorunur.`,
      type: 'security',
    });

    onRegisterSuccess(newUser);
  };

  return (
    <div className="min-h-full p-6 bg-[#F8FAFC] flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <CyberGuardLogo size="sm" />
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#0D9488]">
            SHA-256 Qorunan
          </span>
        </div>

        <h1 className="text-xl font-extrabold text-slate-900">
          Yeni Hesab Yaradın
        </h1>
        <p className="text-xs text-slate-500 mt-0.5 mb-4">
          Rəqəmsal təhlükəsizliyiniz üçün unikal profil yaradın
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Ad və Soyad */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ad və Soyad
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Məs: Aysel Məmmədova"
                className={`w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-2xl border outline-none transition ${
                  nameTaken
                    ? 'border-[#EF4444] focus:ring-2 focus:ring-red-200'
                    : nameAvailable
                    ? 'border-[#22C55E] focus:ring-2 focus:ring-emerald-200'
                    : 'border-slate-200 focus:border-[#14B8A6]'
                }`}
              />
            </div>
            {nameAvailable && (
              <p className="mt-1 text-[11px] font-semibold text-[#22C55E] flex items-center gap-1">
                <span>✓ Bu ad istifadəyə uyğundur</span>
              </p>
            )}
            {nameTaken && (
              <p className="mt-1 text-[11px] font-semibold text-[#EF4444] flex items-center gap-1">
                <span>✕ Bu ad artıq sistemdə mövcuddur</span>
              </p>
            )}
          </div>

          {/* E-Poçt */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              E-Poçt
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ad@numune.az"
                className={`w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-2xl border outline-none transition ${
                  emailTaken
                    ? 'border-[#EF4444] focus:ring-2 focus:ring-red-200'
                    : 'border-slate-200 focus:border-[#14B8A6]'
                }`}
              />
            </div>
            {emailTaken && (
              <p className="mt-1 text-[11px] font-semibold text-[#EF4444]">
                ✕ Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib
              </p>
            )}
          </div>

          {/* Nömrə */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nömrə
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+994 XX XXX XX XX"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-2xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              />
            </div>
          </div>

          {/* Şifrə */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Şifrə
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Güclü şifrə daxil edin"
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-white rounded-2xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Meter */}
            {password.length > 0 && (
              <div className="mt-2 p-2.5 rounded-xl bg-white border border-slate-100 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-500">Şifrə Gücü:</span>
                  <span
                    className={
                      strength.label === 'Güclü'
                        ? 'text-[#22C55E]'
                        : strength.label === 'Orta'
                        ? 'text-amber-500'
                        : 'text-[#EF4444]'
                    }
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1 h-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`rounded-full transition-colors ${
                        strength.score >= step
                          ? strength.label === 'Güclü'
                            ? 'bg-[#22C55E]'
                            : strength.label === 'Orta'
                            ? 'bg-amber-400'
                            : 'bg-[#EF4444]'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 pt-1 text-[10px]">
                  <RuleItem ok={strength.rules.length} text="Min. 8 simvol" />
                  <RuleItem ok={strength.rules.upper} text="1 böyük hərf" />
                  <RuleItem ok={strength.rules.number} text="1 rəqəm" />
                  <RuleItem ok={strength.rules.special} text="1 xüsusi simvol" />
                </div>
              </div>
            )}
          </div>

          {/* Şifrəni Təsdiqlə */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Şifrəni Təsdiqlə
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPass ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Şifrəni təkrar yazın"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-2xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              />
            </div>
          </div>

          {/* Security Toggles */}
          <div className="space-y-2 pt-1">
            <ToggleRow
              icon={<Fingerprint className="w-4 h-4 text-[#9333EA]" />}
              label="Sima imza aktivləşdir"
              checked={simaEnabled}
              onChange={() => setSimaEnabled((v) => !v)}
            />
            <ToggleRow
              icon={<ShieldCheck className="w-4 h-4 text-[#0D9488]" />}
              label="2FA (İki mərhələli qoruma)"
              checked={twoFactorEnabled}
              onChange={() => setTwoFactorEnabled((v) => !v)}
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 rounded-2xl bg-red-50 border border-red-200 text-[#EF4444] text-xs font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] hover:brightness-105 text-white font-bold text-sm shadow-lg shadow-teal-500/25 transition cursor-pointer"
          >
            Qeydiyyatdan keç
          </button>
        </form>
      </div>

      <div className="pt-5 pb-2 text-center">
        <button
          type="button"
          onClick={onGoLogin}
          className="text-xs font-medium text-slate-600 hover:text-[#0D9488] transition cursor-pointer"
        >
          Artıq hesabınız var?{' '}
          <span className="font-bold text-[#0D9488] underline underline-offset-2">
            Daxil olun
          </span>
        </button>
      </div>
    </div>
  );
}

function RuleItem({ ok, text }) {
  return (
    <div className={`flex items-center gap-1 ${ok ? 'text-[#22C55E]' : 'text-slate-400'}`}>
      {ok ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
      <span>{text}</span>
    </div>
  );
}

function ToggleRow({ icon, label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200/80">
      <div className="flex items-center gap-2.5">
        {icon}
        <span className="text-xs font-semibold text-slate-700">{label}</span>
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
          checked ? 'bg-[#14B8A6]' : 'bg-slate-300'
        }`}
      >
        <div
          className={`w-4.5 h-4.5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
