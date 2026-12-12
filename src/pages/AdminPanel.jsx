import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Users,
  ShieldAlert,
  UserCheck,
  RotateCcw,
  Unlock,
  Github,
  ExternalLink,
  Sliders,
  Activity,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import {
  getUsers,
  getAuditLogs,
  getLockedAccounts,
  unlockAccount,
  refundTransaction,
  savePlans,
  recordAuditLog,
} from '../utils/storage';

export default function AdminPanel({
  plans,
  onPlansChange,
  transactions,
  onTransactionsChange,
  onBackToUser,
  onAdminLogout,
}) {
  const [activeTab, setActiveTab] = useState('finance'); // 'finance' | 'security'
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [lockedAccounts, setLockedAccounts] = useState([]);

  const refreshData = () => {
    setUsers(getUsers());
    setLogs(getAuditLogs());
    setLockedAccounts(getLockedAccounts());
  };

  useEffect(() => {
    refreshData();
    const timer = setInterval(refreshData, 2000);
    return () => clearInterval(timer);
  }, []);

  const totalRevenue = transactions
    .filter((t) => t.status === 'Uğurlu')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const activeSubscribers = users.filter((u) => u.plan && u.plan !== 'Pulsuz').length;

  const blockedAttacks = logs.filter(
    (l) => l.severity === 'danger' || l.severity === 'warning'
  ).length;

  const handlePriceChange = (planId, newPrice) => {
    const num = parseFloat(newPrice);
    if (Number.isNaN(num) || num < 0) return;
    const updated = plans.map((p) =>
      p.id === planId ? { ...p, price: num } : p
    );
    savePlans(updated);
    onPlansChange(updated);
  };

  const handleToggleDiscount = (planId) => {
    const updated = plans.map((p) =>
      p.id === planId
        ? { ...p, discountBadge: p.discountBadge ? null : '40%' }
        : p
    );
    savePlans(updated);
    onPlansChange(updated);
  };

  const handleTogglePlanActive = (planId) => {
    const updated = plans.map((p) =>
      p.id === planId ? { ...p, active: !p.active } : p
    );
    savePlans(updated);
    onPlansChange(updated);
  };

  const handleRefund = (tx) => {
    const updated = refundTransaction(tx.id);
    onTransactionsChange(updated);
    recordAuditLog({
      type: 'Ödəniş Geri Qaytarıldı',
      severity: 'warning',
      userEmail: tx.userEmail,
      userName: tx.userName,
      details: `${tx.id} (${tx.amount} ₼) admin tərəfindən geri qaytarıldı.`,
    });
    refreshData();
  };

  const handleUnlock = (email) => {
    unlockAccount(email);
    recordAuditLog({
      type: 'Admin Bloku Açdı',
      severity: 'success',
      userEmail: email,
      userName: 'Admin',
      details: `${email} üçün 60 saniyəlik Brute-Force bloku admin tərəfindən açıldı.`,
    });
    refreshData();
  };

  return (
    <div className="min-h-full bg-[#F8FAFC] p-4 sm:p-6 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-[20px] border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
            Ödəniş və Təhlükəsizlik Admin Paneli
          </h1>
          <p className="text-xs text-slate-500">
            Real-vaxt maliyyə, tarif və kiber-təhlükəsizlik monitorinqi
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onBackToUser && (
            <button
              type="button"
              onClick={onBackToUser}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>İstifadəçi Görünüşü</span>
            </button>
          )}
          {onAdminLogout && (
            <button
              type="button"
              onClick={onAdminLogout}
              className="px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-[#EF4444] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Admin Çıxış</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          icon={<DollarSign className="w-4 h-4 text-[#0D9488]" />}
          bg="bg-teal-50"
          label="Ümumi Gəlir"
          value={`${totalRevenue.toFixed(2)} ₼`}
        />
        <KpiCard
          icon={<UserCheck className="w-4 h-4 text-[#9333EA]" />}
          bg="bg-purple-50"
          label="Aktiv Abunəçilər"
          value={activeSubscribers}
        />
        <KpiCard
          icon={<Users className="w-4 h-4 text-blue-600" />}
          bg="bg-blue-50"
          label="Qeydiyyatlı İstifadəçilər"
          value={users.length}
        />
        <KpiCard
          icon={<ShieldAlert className="w-4 h-4 text-[#EF4444]" />}
          bg="bg-red-50"
          label="Bloklanmış Hücumlar"
          value={blockedAttacks}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80">
        <button
          type="button"
          onClick={() => setActiveTab('finance')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'finance'
              ? 'bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Maliyyə və Abunəlik İdarəetməsi</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
            activeTab === 'security'
              ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>Təhlükəsizlik Monitorinqi</span>
        </button>
      </div>

      {/* TAB 1: FINANCE & SUBSCRIPTIONS */}
      {activeTab === 'finance' && (
        <div className="space-y-5">
          {/* Live Plan Controls */}
          <div className="bg-white rounded-[20px] border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Canlı Tarif İdarəetməsi (Real-Vaxt)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-800">
                      {plan.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleTogglePlanActive(plan.id)}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                        plan.active
                          ? 'bg-emerald-100 text-[#22C55E]'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {plan.active ? 'Aktivdir' : 'Deaktiv'}
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                      Qiymət (₼)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={plan.price}
                      onChange={(e) => handlePriceChange(plan.id, e.target.value)}
                      className="w-full px-3 py-1.5 text-xs font-bold bg-white rounded-xl border border-slate-200 outline-none focus:border-[#14B8A6]"
                    />
                  </div>

                  {plan.id === 'monthly' && (
                    <button
                      type="button"
                      onClick={() => handleToggleDiscount(plan.id)}
                      className={`w-full py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                        plan.discountBadge
                          ? 'bg-[#EF4444] text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {plan.discountBadge
                        ? '40% Endirim Nişanı: Açıq'
                        : '40% Endirim Nişanı: Bağlı'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Transactions & Users Table */}
          <div className="bg-white rounded-[20px] border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Ödənişlər və İstifadəçi Cədvəli
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-2">İstifadəçi</th>
                    <th className="py-2.5 px-2">E-Poçt</th>
                    <th className="py-2.5 px-2">Plan</th>
                    <th className="py-2.5 px-2">Maskalı Kart</th>
                    <th className="py-2.5 px-2">Məbləğ</th>
                    <th className="py-2.5 px-2">Tarix</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2 text-right">Əməliyyat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-2 font-bold text-slate-800">
                        {tx.userName}
                      </td>
                      <td className="py-2.5 px-2 text-slate-600">{tx.userEmail}</td>
                      <td className="py-2.5 px-2 font-semibold text-[#0D9488]">
                        {tx.planName}
                      </td>
                      <td className="py-2.5 px-2 font-mono text-slate-600">
                        {tx.maskedCard}
                      </td>
                      <td className="py-2.5 px-2 font-bold text-slate-900">
                        {Number(tx.amount).toFixed(2)} ₼
                      </td>
                      <td className="py-2.5 px-2 text-slate-500">
                        {new Date(tx.date).toLocaleDateString('az-AZ')}
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            tx.status === 'Uğurlu'
                              ? 'bg-emerald-50 text-[#22C55E]'
                              : 'bg-red-50 text-[#EF4444]'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right">
                        {tx.status === 'Uğurlu' ? (
                          <button
                            type="button"
                            onClick={() => handleRefund(tx)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[#EF4444] text-[11px] font-bold cursor-pointer transition"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Geri qaytar (Refund)</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SECURITY MONITORING */}
      {activeTab === 'security' && (
        <div className="space-y-4">
          {/* Active Lockouts */}
          <div className="bg-white rounded-[20px] border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#EF4444]" />
              <span>Hazırda Bloklanmış Hesablar (Brute-Force)</span>
            </h2>
            {lockedAccounts.length === 0 ? (
              <p className="text-xs text-slate-500">
                Hazırda 60 saniyəlik blokda olan hesab yoxdur.
              </p>
            ) : (
              <div className="space-y-2">
                {lockedAccounts.map((acc) => (
                  <div
                    key={acc.email}
                    className="flex items-center justify-between p-3 rounded-xl bg-red-50 border border-red-200"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {acc.email}
                      </p>
                      <p className="text-[11px] text-[#EF4444]">
                        Qalan blok müddəti: {acc.remainingSec}s ({acc.count} cəhd)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUnlock(acc.email)}
                      className="px-3 py-1.5 rounded-xl bg-[#22C55E] hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Bloku Aç (Unlock)</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Log Table */}
          <div className="bg-white rounded-[20px] border border-slate-200/80 p-4 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">
              Təhlükəsizlik Jurnalı (Security Audit Log)
            </h2>
            <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2 px-2">Hadisə</th>
                    <th className="py-2 px-2">İstifadəçi</th>
                    <th className="py-2 px-2">Təfərrüat</th>
                    <th className="py-2 px-2 text-right">Vaxt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            log.severity === 'danger'
                              ? 'bg-red-50 text-[#EF4444]'
                              : log.severity === 'warning'
                              ? 'bg-amber-50 text-amber-700'
                              : log.severity === 'success'
                              ? 'bg-emerald-50 text-[#22C55E]'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {log.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-2">
                        <p className="font-bold text-slate-800">{log.userName}</p>
                        <p className="text-[10px] text-slate-400">{log.userEmail}</p>
                      </td>
                      <td className="py-2.5 px-2 text-slate-600">{log.details}</td>
                      <td className="py-2.5 px-2 text-right text-[11px] text-slate-400 whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString('az-AZ', {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Admin Footer with GitHub Repository Badge */}
      <footer className="pt-2 pb-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 text-xs text-slate-500">
        <span>CyberGuard Enterprise Security • SHA-256 & Luhn Protected</span>
        <a
          href="https://github.com/BiboStudios/cyberguard-web"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition"
        >
          <Github className="w-3.5 h-3.5 text-teal-400" />
          <span>GitHub Repozitoriyası (Source Code)</span>
          <ExternalLink className="w-3 h-3 text-slate-400" />
        </a>
      </footer>
    </div>
  );
}

function KpiCard({ icon, bg, label, value }) {
  return (
    <div className="bg-white p-3.5 rounded-[20px] border border-slate-200/80 shadow-xs">
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-2 rounded-xl ${bg}`}>{icon}</div>
        <span className="text-[11px] font-semibold text-slate-500 leading-tight">
          {label}
        </span>
      </div>
      <p className="text-lg font-extrabold text-slate-900">{value}</p>
    </div>
  );
}
