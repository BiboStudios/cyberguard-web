import React, { useState } from 'react';
import {
  User,
  Mail,
  Key,
  Phone,
  Settings,
  Check,
  X,
  ShieldCheck,
  History,
  LogOut,
  Pencil,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  getInitials,
  sanitizeInput,
  sha256,
  checkPasswordStrength,
  maskPhone,
} from '../utils/security';
import {
  isNameUnique,
  isEmailUnique,
  updateUser,
  recordAuditLog,
  getAuditLogs,
} from '../utils/storage';

export default function ProfilePage({ user, onUserUpdate, onLogout }) {
  const [editingField, setEditingField] = useState(null); // 'name' | 'email' | 'phone' | 'password'
  const [fieldValue, setFieldValue] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'error' | 'success', text: string }
  const [showLogs, setShowLogs] = useState(false);

  const initials = getInitials(user?.name);
  const strength = checkPasswordStrength(newPassword);

  const startEdit = (field, currentVal = '') => {
    setFeedback(null);
    setEditingField(field);
    setFieldValue(currentVal);
    setOldPassword('');
    setNewPassword('');
  };

  const handleSaveField = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (editingField === 'name') {
      const { sanitized, hasThreat } = sanitizeInput(fieldValue);
      if (hasThreat) {
        recordAuditLog({
          type: 'XSS Cəhdi Bloklandı',
          severity: 'danger',
          userEmail: user.email,
          userName: user.name,
          details: 'Profil adının redaktəsi zamanı XSS cəhdi bloklandı.',
        });
        setFeedback({
          type: 'error',
          text: 'Təhlükəsizlik xəbərdarlığı: Zərərli kod daxil etmək qadağandır!',
        });
        return;
      }
      if (!sanitized || sanitized.length < 2) {
        setFeedback({ type: 'error', text: 'Ad və Soyad ən azı 2 simvol olmalıdır.' });
        return;
      }
      if (!isNameUnique(sanitized, user.id)) {
        recordAuditLog({
          type: 'Dublikat Ad Bloklandı',
          severity: 'warning',
          userEmail: user.email,
          userName: user.name,
          details: `Profil redaktəsində mövcud ad cəhdi bloklandı: "${sanitized}"`,
        });
        setFeedback({
          type: 'error',
          text: 'Bu ad artıq sistemdə mövcuddur. Zəhmət olmasa fərqli ad seçin.',
        });
        return;
      }
      const updated = updateUser(user.id, { name: sanitized });
      onUserUpdate(updated);
      recordAuditLog({
        type: 'Profil Yeniləndi',
        severity: 'info',
        userEmail: updated.email,
        userName: updated.name,
        details: `İstifadəçi adı yeniləndi: ${updated.name}`,
      });
      setEditingField(null);
      setFeedback({ type: 'success', text: 'Ad və Soyad uğurla yeniləndi.' });
    }

    if (editingField === 'email') {
      const { sanitized, hasThreat } = sanitizeInput(fieldValue);
      if (hasThreat) {
        recordAuditLog({
          type: 'XSS Cəhdi Bloklandı',
          severity: 'danger',
          userEmail: user.email,
          userName: user.name,
          details: 'E-Poçt redaktəsi zamanı XSS cəhdi bloklandı.',
        });
        setFeedback({ type: 'error', text: 'Zərərli kod daxil etmək qadağandır!' });
        return;
      }
      if (!sanitized || !sanitized.includes('@')) {
        setFeedback({ type: 'error', text: 'Düzgün E-Poçt ünvanı daxil edin.' });
        return;
      }
      if (!isEmailUnique(sanitized, user.id)) {
        setFeedback({
          type: 'error',
          text: 'Bu e-poçt ünvanı ilə artıq qeydiyyatdan keçilib.',
        });
        return;
      }
      const updated = updateUser(user.id, { email: sanitized.toLowerCase() });
      onUserUpdate(updated);
      recordAuditLog({
        type: 'E-Poçt Yeniləndi',
        severity: 'info',
        userEmail: updated.email,
        userName: updated.name,
        details: `E-poçt ünvanı dəyişdirildi.`,
      });
      setEditingField(null);
      setFeedback({ type: 'success', text: 'E-Poçt uğurla yeniləndi.' });
    }

    if (editingField === 'phone') {
      const { sanitized, hasThreat } = sanitizeInput(fieldValue);
      if (hasThreat) {
        setFeedback({ type: 'error', text: 'Zərərli kod daxil etmək qadağandır!' });
        return;
      }
      const updated = updateUser(user.id, { phone: sanitized });
      onUserUpdate(updated);
      recordAuditLog({
        type: 'Nömrə Yeniləndi',
        severity: 'info',
        userEmail: updated.email,
        userName: updated.name,
        details: `Telefon nömrəsi yeniləndi (${maskPhone(sanitized)}).`,
      });
      setEditingField(null);
      setFeedback({ type: 'success', text: 'Nömrə uğurla yeniləndi.' });
    }

    if (editingField === 'password') {
      const oldHash = await sha256(oldPassword);
      if (oldHash !== user.passwordHash) {
        setFeedback({ type: 'error', text: 'Cari şifrə yanlışdır.' });
        return;
      }
      if (!strength.isValid) {
        setFeedback({
          type: 'error',
          text: 'Yeni şifrə minimum 8 simvol, 1 böyük hərf, 1 rəqəm və 1 xüsusi simvol daxil etməlidir.',
        });
        return;
      }
      const newHash = await sha256(newPassword);
      const updated = updateUser(user.id, { passwordHash: newHash });
      onUserUpdate(updated);
      recordAuditLog({
        type: 'Şifrə Dəyişdirildi',
        severity: 'success',
        userEmail: updated.email,
        userName: updated.name,
        details: 'İstifadəçi şifrəsi SHA-256 ilə yeniləndi.',
      });
      setEditingField(null);
      setFeedback({ type: 'success', text: 'Şifrəniz uğurla dəyişdirildi.' });
    }
  };

  const toggleSima = () => {
    const nextVal = !user.simaEnabled;
    const updated = updateUser(user.id, { simaEnabled: nextVal });
    onUserUpdate(updated);
    recordAuditLog({
      type: 'Sima İmza Dəyişikliyi',
      severity: 'info',
      userEmail: updated.email,
      userName: updated.name,
      details: `Sima İmza ${nextVal ? 'aktivləşdirildi' : 'deaktiv edildi'}.`,
    });
  };

  const toggle2FA = () => {
    const nextVal = !user.twoFactorEnabled;
    const updated = updateUser(user.id, { twoFactorEnabled: nextVal });
    onUserUpdate(updated);
    recordAuditLog({
      type: '2FA Dəyişikliyi',
      severity: 'info',
      userEmail: updated.email,
      userName: updated.name,
      details: `2FA İki Mərhələli Qoruma ${nextVal ? 'aktivləşdirildi' : 'deaktiv edildi'}.`,
    });
  };

  const userLogs = getAuditLogs()
    .filter((l) => l.userEmail === user?.email)
    .slice(0, 12);

  return (
    <div className="p-5 space-y-4 pb-10">
      <h1 className="text-xl font-extrabold text-slate-900">Hesabım</h1>

      {/* Dynamic User Info Block */}
      <div className="flex items-center gap-3.5 bg-white p-4 rounded-[20px] border border-slate-100 shadow-xs">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#14B8A6] to-[#0D9488] text-white font-extrabold text-lg flex items-center justify-center shadow-md shadow-teal-500/20 shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-base font-extrabold text-slate-900 truncate">
            {user?.name}
          </p>
          <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          <span className="mt-1 inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-[#0D9488]">
            Plan: {user?.plan || 'Pulsuz'}
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className={`flex items-start gap-2 p-3 rounded-2xl text-xs font-medium border ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-[#EF4444]'
              : 'bg-emerald-50 border-emerald-200 text-[#22C55E]'
          }`}
        >
          {feedback.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Profile Details Card (Teal container) */}
      <div className="rounded-[20px] bg-gradient-to-br from-[#14B8A6] to-[#0D9488] p-4 text-white shadow-lg shadow-teal-500/20 divide-y divide-white/15">
        <ProfileRow
          icon={<User className="w-4 h-4" />}
          label="Ad və Soyad"
          value={user?.name}
          onEdit={() => startEdit('name', user?.name)}
        />
        <ProfileRow
          icon={<Mail className="w-4 h-4" />}
          label="E-Poçt"
          value={user?.email}
          onEdit={() => startEdit('email', user?.email)}
        />
        <ProfileRow
          icon={<Key className="w-4 h-4" />}
          label="Şifrəni Dəyiş"
          value="••••••••••••"
          onEdit={() => startEdit('password', '')}
        />
        <ProfileRow
          icon={<Phone className="w-4 h-4" />}
          label="Nömrə"
          value={maskPhone(user?.phone)}
          onEdit={() => startEdit('phone', user?.phone)}
        />
      </div>

      {/* Inline Edit Modal/Card */}
      {editingField && (
        <form
          onSubmit={handleSaveField}
          className="bg-white p-4 rounded-[20px] border border-teal-200 shadow-md space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              {editingField === 'name' && 'Ad və Soyadı Redaktə Et'}
              {editingField === 'email' && 'E-Poçtu Redaktə Et'}
              {editingField === 'phone' && 'Nömrəni Redaktə Et'}
              {editingField === 'password' && 'Şifrəni Dəyiş (SHA-256)'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingField(null)}
              className="text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {editingField === 'password' ? (
            <div className="space-y-2.5">
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Cari şifrə"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Yeni güclü şifrə"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              />
              <p className="text-[11px] text-slate-500">
                Şifrə gücü:{' '}
                <strong
                  className={
                    strength.label === 'Güclü' ? 'text-[#22C55E]' : 'text-amber-600'
                  }
                >
                  {strength.label}
                </strong>
              </p>
            </div>
          ) : (
            <input
              type={editingField === 'email' ? 'email' : 'text'}
              value={fieldValue}
              onChange={(e) => setFieldValue(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none"
              autoFocus
            />
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
            >
              Yadda Saxla
            </button>
            <button
              type="button"
              onClick={() => setEditingField(null)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold cursor-pointer"
            >
              Ləğv et
            </button>
          </div>
        </form>
      )}

      {/* Security Controls */}
      <div className="space-y-2.5">
        {/* Light purple pill bar for Sima imza */}
        <button
          type="button"
          onClick={toggleSima}
          className="w-full flex items-center justify-between px-4 py-3.5 rounded-full bg-purple-100/90 hover:bg-purple-200/80 text-purple-950 transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                user?.simaEnabled ? 'bg-[#22C55E]' : 'bg-[#EF4444]'
              }`}
            >
              {user?.simaEnabled ? <Check className="w-3.5 h-3.5" /> : 'X'}
            </span>
            <span className="text-sm font-bold">Sima imza</span>
          </div>
          <Settings className="w-4 h-4 text-purple-700" />
        </button>

        {/* Secondary Toggle Row for 2FA */}
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-slate-100 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#0D9488]" />
            <span className="text-xs font-bold text-slate-800">2FA Təsdiqləmə</span>
          </div>
          <button
            type="button"
            onClick={toggle2FA}
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
              user?.twoFactorEnabled ? 'bg-[#14B8A6]' : 'bg-slate-300'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                user?.twoFactorEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Giriş Tarixçəsi (Security Logs) */}
        <button
          type="button"
          onClick={() => setShowLogs((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-slate-100 shadow-xs hover:bg-slate-50 transition cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-slate-600" />
            <span className="text-xs font-bold text-slate-800">
              Giriş Tarixçəsi (Security Logs)
            </span>
          </div>
          <span className="text-[11px] font-semibold text-[#0D9488]">
            {showLogs ? 'Gizlət' : `${userLogs.length} qeyd`}
          </span>
        </button>

        {showLogs && (
          <div className="bg-white rounded-2xl border border-slate-100 p-3 space-y-2 max-h-56 overflow-y-auto">
            {userLogs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-3">
                Hadisə tapılmadı.
              </p>
            ) : (
              userLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-50 text-xs border border-slate-100"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{log.type}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(log.timestamp).toLocaleTimeString('az-AZ', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">{log.details}</p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Logout Button */}
      <div className="pt-2 flex justify-center">
        <button
          type="button"
          onClick={onLogout}
          className="px-10 py-3 rounded-full bg-[#EF4444] hover:bg-red-600 text-white font-bold text-sm shadow-lg shadow-red-500/25 flex items-center gap-2 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Çıxış</span>
        </button>
      </div>
    </div>
  );
}

function ProfileRow({ icon, label, value, onEdit }) {
  return (
    <div className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="p-2 rounded-xl bg-white/15 shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-[11px] text-teal-100 font-medium">{label}</p>
          <p className="text-xs font-bold truncate">{value}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition shrink-0 cursor-pointer"
        aria-label={`${label} redaktə et`}
      >
        <Pencil className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
