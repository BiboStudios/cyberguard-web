import { sha256 } from './security';

const KEYS = {
  USERS: 'cyberguard_users',
  SESSION: 'cyberguard_session',
  ATTEMPTS: 'cyberguard_attempts',
  LOGS: 'cyberguard_logs',
  PLANS: 'cyberguard_plans',
  TRANSACTIONS: 'cyberguard_transactions',
  NOTIFICATIONS: 'cyberguard_notifications',
  AUTO_LOCK: 'cyberguard_autolock',
  ADMIN_SESSION: 'cyberguard_admin_session',
};

export const ADMIN_USERNAME = 'BiboStudios';
export const ADMIN_PASSWORD_HASH =
  'df11c68b2c2e4ac8f1bedf9530d90ad60631b5bc10f8cb479c80de280bc059ff';

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds

const DEFAULT_PLANS = [
  {
    id: 'one-time',
    name: 'Birdəfəlik Skan',
    description: '1 dəfəlik tam dərin skan və hesabat',
    price: 9.99,
    currency: '₼',
    discountBadge: null,
    hasStar: false,
    variant: 'lavender',
    active: true,
    periodLabel: '1 dəfə',
  },
  {
    id: 'monthly',
    name: 'Aylıq Abunəlik',
    description: 'Limitsiz aylıq monitorinq və avtomatik bildirişlər',
    price: 14.99,
    currency: '₼',
    discountBadge: '40%',
    hasStar: false,
    variant: 'teal',
    active: true,
    periodLabel: 'aylıq',
  },
  {
    id: 'yearly',
    name: 'İllik Abunəlik',
    description: '24/7 tam qoruma, prioritet ETX dəstəyi və AI analiz',
    price: 119.99,
    currency: '₼',
    discountBadge: null,
    hasStar: true,
    variant: 'teal',
    active: true,
    periodLabel: 'illik',
  },
];

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Sistem Qoruması Aktivdir',
    message: 'CyberGuard 24/7 rəqəmsal izləmə modulu aktivləşdirildi.',
    time: 'Bu gün, 09:30',
    read: false,
    type: 'security',
  },
  {
    id: 'notif-2',
    title: 'SHA-256 Şifrələmə Yoxlanışı',
    message: 'Hesab məlumatlarınız yüksək səviyyəli kriptoqrafik müdafiə altındadır.',
    time: 'Dünən, 18:15',
    read: false,
    type: 'info',
  },
];

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function initStorage() {
  const users = safeParse(KEYS.USERS, null);
  if (!users || !Array.isArray(users) || users.length === 0) {
    const demoHash = await sha256('Password123!');
    const demoUser = {
      id: 'usr-demo-001',
      name: 'İstifadəçi adı',
      email: 'istifadeci123@gmail.com',
      phone: '+994 50 123 45 67',
      passwordHash: demoHash,
      simaEnabled: false,
      twoFactorEnabled: false,
      plan: 'Pulsuz',
      createdAt: new Date().toISOString(),
    };
    safeSet(KEYS.USERS, [demoUser]);
  }

  if (!safeParse(KEYS.PLANS, null)) {
    safeSet(KEYS.PLANS, DEFAULT_PLANS);
  }

  if (!safeParse(KEYS.TRANSACTIONS, null)) {
    safeSet(KEYS.TRANSACTIONS, [
      {
        id: 'TXN-90241',
        userId: 'usr-demo-001',
        userName: 'İstifadəçi adı',
        userEmail: 'istifadeci123@gmail.com',
        planId: 'monthly',
        planName: 'Aylıq Abunəlik',
        maskedCard: '**** **** **** 4242',
        amount: 14.99,
        date: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'Uğurlu',
      },
    ]);
  }

  if (!safeParse(KEYS.LOGS, null)) {
    safeSet(KEYS.LOGS, [
      {
        id: 'log-init-1',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        type: 'Sistem Başladıldı',
        severity: 'info',
        userEmail: 'system@cyberguard.az',
        userName: 'CyberGuard Core',
        details: 'Enterprise təhlükəsizlik təbəqəsi və SHA-256 modulu aktivləşdirildi.',
      },
    ]);
  }

  if (!safeParse(KEYS.NOTIFICATIONS, null)) {
    safeSet(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
  }

  if (localStorage.getItem(KEYS.AUTO_LOCK) === null) {
    safeSet(KEYS.AUTO_LOCK, true);
  }
}

// Users
export function getUsers() {
  return safeParse(KEYS.USERS, []);
}

export function saveUsers(users) {
  safeSet(KEYS.USERS, users);
}

export function findUserByEmail(email = '') {
  const normalized = email.trim().toLowerCase();
  return getUsers().find((u) => u.email.trim().toLowerCase() === normalized) || null;
}

export function findUserById(id) {
  return getUsers().find((u) => u.id === id) || null;
}

export function isNameUnique(name = '', excludeUserId = null) {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return false;
  return !getUsers().some(
    (u) => u.id !== excludeUserId && u.name.trim().toLowerCase() === normalized
  );
}

export function isEmailUnique(email = '', excludeUserId = null) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return !getUsers().some(
    (u) => u.id !== excludeUserId && u.email.trim().toLowerCase() === normalized
  );
}

export function updateUser(userId, patch) {
  const users = getUsers();
  const updated = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
  saveUsers(updated);
  return updated.find((u) => u.id === userId) || null;
}

// Session
export function getSession() {
  return safeParse(KEYS.SESSION, null);
}

export function setSession(userId) {
  const session = {
    userId,
    loginAt: new Date().toISOString(),
    lastActivity: Date.now(),
  };
  safeSet(KEYS.SESSION, session);
  return session;
}

export function updateSessionActivity() {
  const session = getSession();
  if (session) {
    session.lastActivity = Date.now();
    safeSet(KEYS.SESSION, session);
  }
}

export function clearSession() {
  localStorage.removeItem(KEYS.SESSION);
}

// Brute-Force & Lockout
export function getAllAttempts() {
  return safeParse(KEYS.ATTEMPTS, {});
}

export function getLockoutState(email = '') {
  const key = (email || 'device_default').trim().toLowerCase();
  const attemptsMap = getAllAttempts();
  const entry = attemptsMap[key] || { count: 0, lockedUntil: null };

  if (entry.lockedUntil && Date.now() < entry.lockedUntil) {
    const remainingSec = Math.ceil((entry.lockedUntil - Date.now()) / 1000);
    return {
      isLocked: true,
      remainingSec,
      count: entry.count,
      remainingAttempts: 0,
    };
  }

  // If lock expired, reset
  if (entry.lockedUntil && Date.now() >= entry.lockedUntil) {
    attemptsMap[key] = { count: 0, lockedUntil: null };
    safeSet(KEYS.ATTEMPTS, attemptsMap);
    return {
      isLocked: false,
      remainingSec: 0,
      count: 0,
      remainingAttempts: MAX_LOGIN_ATTEMPTS,
    };
  }

  return {
    isLocked: false,
    remainingSec: 0,
    count: entry.count,
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - entry.count),
  };
}

export function recordFailedAttempt(email = '') {
  const key = (email || 'device_default').trim().toLowerCase();
  const attemptsMap = getAllAttempts();
  const current = attemptsMap[key] || { count: 0, lockedUntil: null };
  const newCount = current.count + 1;

  if (newCount >= MAX_LOGIN_ATTEMPTS) {
    const lockedUntil = Date.now() + LOCKOUT_DURATION_MS;
    attemptsMap[key] = { count: newCount, lockedUntil };
    safeSet(KEYS.ATTEMPTS, attemptsMap);
    return {
      isLocked: true,
      remainingSec: 60,
      count: newCount,
      remainingAttempts: 0,
    };
  }

  attemptsMap[key] = { count: newCount, lockedUntil: null };
  safeSet(KEYS.ATTEMPTS, attemptsMap);
  return {
    isLocked: false,
    remainingSec: 0,
    count: newCount,
    remainingAttempts: MAX_LOGIN_ATTEMPTS - newCount,
  };
}

export function resetAttempts(email = '') {
  const key = (email || 'device_default').trim().toLowerCase();
  const attemptsMap = getAllAttempts();
  delete attemptsMap[key];
  safeSet(KEYS.ATTEMPTS, attemptsMap);
}

export function unlockAccount(email = '') {
  resetAttempts(email);
}

export function getLockedAccounts() {
  const attemptsMap = getAllAttempts();
  const now = Date.now();
  return Object.entries(attemptsMap)
    .filter(([, val]) => val.lockedUntil && val.lockedUntil > now)
    .map(([email, val]) => ({
      email,
      remainingSec: Math.ceil((val.lockedUntil - now) / 1000),
      count: val.count,
    }));
}

// Security Audit Logs
export function getAuditLogs() {
  return safeParse(KEYS.LOGS, []);
}

export function recordAuditLog({ type, severity = 'info', userEmail = 'Anonim', userName = 'Sistem', details }) {
  const logs = getAuditLogs();
  const newLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    type,
    severity,
    userEmail,
    userName,
    details,
  };
  const updated = [newLog, ...logs].slice(0, 150);
  safeSet(KEYS.LOGS, updated);
  return newLog;
}

// Plans
export function getPlans() {
  return safeParse(KEYS.PLANS, DEFAULT_PLANS);
}

export function savePlans(plans) {
  safeSet(KEYS.PLANS, plans);
}

// Transactions
export function getTransactions() {
  return safeParse(KEYS.TRANSACTIONS, []);
}

export function addTransaction(tx) {
  const list = getTransactions();
  const updated = [tx, ...list];
  safeSet(KEYS.TRANSACTIONS, updated);
  return updated;
}

export function refundTransaction(txId) {
  const list = getTransactions();
  const updated = list.map((t) =>
    t.id === txId ? { ...t, status: 'Geri qaytarılıb' } : t
  );
  safeSet(KEYS.TRANSACTIONS, updated);
  return updated;
}

// Notifications
export function getNotifications() {
  return safeParse(KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
}

export function addNotification(notif) {
  const list = getNotifications();
  const updated = [
    {
      id: `notif-${Date.now()}`,
      time: 'İndi',
      read: false,
      ...notif,
    },
    ...list,
  ].slice(0, 30);
  safeSet(KEYS.NOTIFICATIONS, updated);
  return updated;
}

export function markAllNotificationsRead() {
  const list = getNotifications().map((n) => ({ ...n, read: true }));
  safeSet(KEYS.NOTIFICATIONS, list);
  return list;
}

// Auto-lock
export function getAutoLockEnabled() {
  return safeParse(KEYS.AUTO_LOCK, true);
}

export function setAutoLockEnabled(enabled) {
  safeSet(KEYS.AUTO_LOCK, Boolean(enabled));
}

// Admin Session (stored in sessionStorage for stricter isolation)
export function getAdminSession() {
  try {
    return sessionStorage.getItem(KEYS.ADMIN_SESSION) === 'true';
  } catch {
    return false;
  }
}

export function setAdminSession(active) {
  try {
    if (active) {
      sessionStorage.setItem(KEYS.ADMIN_SESSION, 'true');
    } else {
      sessionStorage.removeItem(KEYS.ADMIN_SESSION);
    }
  } catch {
    // ignore storage errors
  }
}
