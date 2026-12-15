import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Crown,
  Globe2,
  IdCard,
  Landmark,
  LayoutDashboard,
  LogOut,
  Map,
  Scale,
  Shield,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpire } from '../../contexts/EmpireContext';
import TopBar from './TopBar';
import EbsOverlay from './EbsOverlay';
import NationalDayOverlay from './NationalDayOverlay';
import EmpireEmblem from '../common/EmpireEmblem';

const NAV_ITEMS = [
  { to: '/dashboard', label: '政務總覽首頁', icon: LayoutDashboard },
  { to: '/civil-registry', label: '戶政與移民署', icon: IdCard },
  { to: '/diplomacy', label: '外交與通訊部', icon: Globe2 },
  { to: '/defense', label: '國防部與軍事', icon: Shield },
  { to: '/finance', label: '財政與中央銀行', icon: Landmark },
  { to: '/justice-cabinet', label: '司法・內閣・榮譽', icon: Scale },
  { to: '/culture-territory', label: '文化・新聞・領土', icon: Map },
  { to: '/statistics', label: '國家統計局', icon: BarChart3 },
];

export default function AppShell() {
  const { userProfile, isSuperAdmin, activeEmpire, logout } = useAuth();
  const { config } = useEmpire();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const defcon = config?.defcon;

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      {/* Watermark */}
      <div className="fixed inset-0 pointer-events-none flex items-center justify-center opacity-[0.035] z-0">
        <EmpireEmblem empire={activeEmpire} type="emblem" className="w-[460px] h-[460px]" />
      </div>

      {/* Martial Law / High DEFCON Ticker */}
      {(defcon?.martialLaw || Number(defcon?.level) <= 2) && (
        <div className="relative z-40 bg-gradient-to-r from-rose-700 via-red-600 to-rose-700 text-white py-1.5 px-4 border-b border-rose-300/40 overflow-hidden">
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded shrink-0">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
              DEFCON {defcon?.level} {defcon?.martialLaw ? '・全國戒嚴警報' : ''}
            </span>
            <div className="flex-1 overflow-hidden">
              <div className="animate-marquee">
                {defcon?.announcement || '雙帝國進入最高戰備戒嚴狀態，跨國電子簽證與外交大廳已暫時封鎖，請全體軍民遵從最高統帥部指令！'}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-1 relative z-10">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col glass-panel border-r border-white/10 p-4 justify-between shrink-0">
          <div className="space-y-6">
            <div className="flex items-center gap-3 px-2 py-1">
              <EmpireEmblem empire={activeEmpire} type="flag" className="w-12 h-8 rounded shadow" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-amber-300 truncate">SUPER GOV TERMINAL</p>
                <p className="text-sm font-black text-white truncate">雙帝國超級政務</p>
              </div>
            </div>

            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40 shadow-lg shadow-amber-950/20'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              {isSuperAdmin && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition mt-3 ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-500 to-rose-600 text-white shadow-lg'
                        : 'bg-amber-500/10 text-amber-300 border border-amber-400/30 hover:bg-amber-500/20'
                    }`
                  }
                >
                  <Crown className="w-4 h-4 shrink-0" />
                  <span>最高管理員總控台</span>
                </NavLink>
              )}
            </nav>
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-2 text-xs">
            <div className="flex items-center gap-2.5">
              {userProfile?.avatarUrl ? (
                <img
                  src={userProfile.avatarUrl}
                  alt={userProfile.displayName}
                  crossOrigin="anonymous"
                  className="w-9 h-9 rounded-full object-cover border border-amber-400/40"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center font-bold text-amber-300">
                  {userProfile?.displayName?.[0] || '帝'}
                </div>
              )}
              <div className="min-w-0">
                <p className="font-bold text-white truncate">{userProfile?.displayName}</p>
                <p className="text-[11px] text-slate-400 truncate">{userProfile?.officialTitle}</p>
              </div>
            </div>
            <div className="flex justify-between text-[11px] pt-1 border-t border-white/10 text-slate-300">
              <span>CED: {(userProfile?.balances?.CED ?? 0).toLocaleString()}</span>
              <span>WED: {(userProfile?.balances?.WED ?? 0).toLocaleString()}</span>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setSidebarOpen(false)}
            />
            <aside className="relative z-10 w-72 max-w-[85vw] bg-slate-950/95 border-r border-white/10 p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-black text-amber-300">雙帝國政務導覽</span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="p-1.5 rounded-lg bg-white/5 text-slate-300"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                            isActive
                              ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
                              : 'text-slate-300 hover:bg-white/5'
                          }`
                        }
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                  {isSuperAdmin && (
                    <NavLink
                      to="/admin"
                      onClick={() => setSidebarOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-amber-500/15 text-amber-300 border border-amber-400/30 mt-3"
                    >
                      <Crown className="w-4 h-4" />
                      <span>最高管理員總控台</span>
                    </NavLink>
                  )}
                </nav>
              </div>
              <button
                type="button"
                onClick={logout}
                className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-600/20 border border-rose-500/30 text-rose-200 text-sm font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>登出系統</span>
              </button>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar onToggleSidebar={() => setSidebarOpen(true)} />
          <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>

      <EbsOverlay />
      <NationalDayOverlay />
    </div>
  );
}
