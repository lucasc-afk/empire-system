import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onValue, ref } from 'firebase/database';
import { db } from '../config/firebase';
import { DEFAULT_CONFIG } from '../config/defaults';
import { useAuth } from './AuthContext';
import { playNotifyBeep } from '../utils/sound';

const EmpireContext = createContext(null);

function deepMergeConfig(remote) {
  if (!remote) return DEFAULT_CONFIG;
  return {
    ...DEFAULT_CONFIG,
    ...remote,
    empires: {
      CE: { ...DEFAULT_CONFIG.empires.CE, ...(remote.empires?.CE || {}) },
      WE: { ...DEFAULT_CONFIG.empires.WE, ...(remote.empires?.WE || {}) },
    },
    exchangeRate: { ...DEFAULT_CONFIG.exchangeRate, ...(remote.exchangeRate || {}) },
    diplomacy: { ...DEFAULT_CONFIG.diplomacy, ...(remote.diplomacy || {}) },
    defcon: { ...DEFAULT_CONFIG.defcon, ...(remote.defcon || {}) },
    isolation: { ...DEFAULT_CONFIG.isolation, ...(remote.isolation || {}) },
    nationalDay: { ...DEFAULT_CONFIG.nationalDay, ...(remote.nationalDay || {}) },
    nationalDayEnvelope: {
      ...DEFAULT_CONFIG.nationalDayEnvelope,
      ...(remote.nationalDayEnvelope || {}),
      claimedBy: remote.nationalDayEnvelope?.claimedBy || {},
    },
    treasury: { ...DEFAULT_CONFIG.treasury, ...(remote.treasury || {}) },
    ranks: remote.ranks || DEFAULT_CONFIG.ranks,
    medals: remote.medals || DEFAULT_CONFIG.medals,
    ebs: { ...DEFAULT_CONFIG.ebs, ...(remote.ebs || {}) },
  };
}

export function EmpireProvider({ children }) {
  const { authUser, activeEmpire, isSuperAdmin, viewMode } = useAuth();
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [usersMap, setUsersMap] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Listen to global /config
  useEffect(() => {
    const unsub = onValue(ref(db, 'config'), (snap) => {
      setConfig(deepMergeConfig(snap.exists() ? snap.val() : null));
    });
    return () => unsub();
  }, []);

  // Listen to /users when authenticated
  useEffect(() => {
    if (!authUser) {
      setUsersMap({});
      return;
    }
    const unsub = onValue(ref(db, 'users'), (snap) => {
      setUsersMap(snap.exists() ? snap.val() : {});
    });
    return () => unsub();
  }, [authUser]);

  // Listen to user's notifications
  useEffect(() => {
    if (!authUser) {
      setNotifications([]);
      return;
    }
    let prevCount = -1;
    const unsub = onValue(ref(db, `notifications/${authUser.uid}`), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      const list = Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      const unreadCount = list.filter((n) => !n.read).length;
      if (prevCount !== -1 && unreadCount > prevCount) {
        playNotifyBeep();
      }
      prevCount = unreadCount;
      setNotifications(list);
    });
    return () => unsub();
  }, [authUser]);

  // Dynamically update CSS variables for active empire theme
  useEffect(() => {
    const root = document.documentElement;
    const emp = config.empires?.[activeEmpire] || config.empires.CE;

    if (isSuperAdmin && viewMode === 'BOTH') {
      root.style.setProperty('--empire-primary', '#0F172A');
      root.style.setProperty('--empire-accent', '#D4AF37');
      root.style.setProperty('--empire-glow', 'rgba(212, 175, 55, 0.35)');
      root.style.setProperty(
        '--empire-bg-gradient',
        'radial-gradient(circle at 12% 18%, rgba(212, 175, 55, 0.16), transparent 44%), radial-gradient(circle at 88% 82%, rgba(225, 29, 72, 0.16), transparent 46%), linear-gradient(135deg, #050B16 0%, #0F172A 50%, #190B10 100%)'
      );
      return;
    }

    const primary = emp.primaryColor || (activeEmpire === 'WE' ? '#1A0B0E' : '#0A192F');
    const accent = emp.accentColor || (activeEmpire === 'WE' ? '#E11D48' : '#D4AF37');
    const glow =
      activeEmpire === 'WE' ? 'rgba(225, 29, 72, 0.38)' : 'rgba(212, 175, 55, 0.35)';
    const bgGrad =
      activeEmpire === 'WE'
        ? `radial-gradient(circle at 18% 18%, rgba(225, 29, 72, 0.18), transparent 46%), radial-gradient(circle at 85% 80%, rgba(244, 63, 94, 0.1), transparent 50%), linear-gradient(135deg, #0D0507 0%, ${primary} 55%, #090406 100%)`
        : `radial-gradient(circle at 15% 15%, rgba(212, 175, 55, 0.16), transparent 45%), radial-gradient(circle at 85% 80%, rgba(56, 189, 248, 0.12), transparent 50%), linear-gradient(135deg, #040914 0%, ${primary} 55%, #050B18 100%)`;

    root.style.setProperty('--empire-primary', primary);
    root.style.setProperty('--empire-accent', accent);
    root.style.setProperty('--empire-glow', glow);
    root.style.setProperty('--empire-bg-gradient', bgGrad);
  }, [activeEmpire, config.empires, isSuperAdmin, viewMode]);

  const usersList = useMemo(() => Object.values(usersMap || {}), [usersMap]);
  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const currentEmpireConfig = config.empires?.[activeEmpire] || config.empires.CE;

  return (
    <EmpireContext.Provider
      value={{
        config,
        currentEmpireConfig,
        usersMap,
        usersList,
        notifications,
        unreadNotifications,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </EmpireContext.Provider>
  );
}

export function useEmpire() {
  const ctx = useContext(EmpireContext);
  if (!ctx) throw new Error('useEmpire must be used inside EmpireProvider');
  return ctx;
}
