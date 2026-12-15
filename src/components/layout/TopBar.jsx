import React, { useEffect, useState } from 'react';
import { CalendarDays, Eye, LogOut, Menu, Sparkles, ShieldAlert } from 'lucide-react';
import { ref, update } from 'firebase/database';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpire } from '../../contexts/EmpireContext';
import { formatGregorianDate, formatImperialEra } from '../../utils/era';
import AnthemPlayer from './AnthemPlayer';
import NotificationBell from './NotificationBell';
import EmpireEmblem from '../common/EmpireEmblem';

export default function TopBar({ onToggleSidebar }) {
  const { userProfile, isSuperAdmin, viewMode, setViewMode, activeEmpire, logout } = useAuth();
  const { config, currentEmpireConfig, addToast } = useEmpire();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const greg = formatGregorianDate(now);
  const eraText = formatImperialEra(
    currentEmpireConfig?.foundingDate,
    currentEmpireConfig?.eraName || '帝國紀元'
  );

  const toggleNationalDay = async () => {
    if (!isSuperAdmin) return;
    const next = !config?.nationalDay?.active;
    await update(ref(db, 'config'), {
      'nationalDay/active': next,
      'nationalDayEnvelope/active': next,
    });
    addToast(next ? '已開啟全站國慶煙火與紅包派發！' : '已關閉國慶特效', 'success');
  };

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-white/10 px-3 sm:px-5 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Hamburger + Empire Title + Date/Era */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>

          <EmpireEmblem empire={activeEmpire} type="emblem" className="w-9 h-9 hidden sm:block" />

          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm sm:text-base font-bold tracking-wide text-white">
                {isSuperAdmin && viewMode === 'BOTH'
                  ? '雙帝國聯合總控台'
                  : `${currentEmpireConfig?.nameZh} (${currentEmpireConfig?.code})`}
              </span>
              {config?.defcon?.martialLaw && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                  <ShieldAlert className="w-3 h-3" /> 戒嚴中
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1 font-mono">
                <CalendarDays className="w-3 h-3 text-amber-400" />
                {greg.dateStr} {greg.timeStr}
              </span>
              <span className="text-slate-500">|</span>
              <span className="text-amber-300 font-medium">{eraText}</span>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Super Admin God-View Switcher */}
          {isSuperAdmin && (
            <div className="inline-flex items-center rounded-xl bg-slate-900/80 border border-amber-400/30 p-0.5">
              <span className="hidden xl:inline-flex items-center gap-1 px-2 text-[11px] text-amber-300">
                <Eye className="w-3.5 h-3.5" /> 上帝視角
              </span>
              {[
                { key: 'CE', label: '大張' },
                { key: 'WE', label: '大吳' },
                { key: 'BOTH', label: '雙國總控' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setViewMode(m.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    viewMode === m.key
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {/* Anthem Player */}
          <AnthemPlayer compact />

          {/* National Day Toggle (Super Admin) */}
          {isSuperAdmin && (
            <button
              type="button"
              onClick={toggleNationalDay}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                config?.nationalDay?.active
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
              title="國慶煙火與紅包特效開關"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">國慶特效</span>
            </button>
          )}

          <NotificationBell />

          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
            <div className="text-right">
              <div className="text-xs font-bold text-white leading-tight">
                {userProfile?.displayName || '公民'}
              </div>
              <div className="text-[10px] text-amber-300/90 leading-tight">
                {userProfile?.citizenId || userProfile?.officialTitle}
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-rose-500/20 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 transition"
              title="登出系統"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
