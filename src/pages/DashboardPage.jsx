import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Crown,
  Globe2,
  IdCard,
  Landmark,
  Map,
  Newspaper,
  Scale,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import { limitToLast, onValue, query, ref } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import EmpireEmblem from '../components/common/EmpireEmblem';
import { formatTimeAgo } from '../utils/era';

const DIPLO_BADGE = {
  ALLIANCE: { text: '戰略同盟', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  NORMAL: { text: '邦交正常', cls: 'bg-sky-500/20 text-sky-300 border-sky-400/40' },
  FRICTION: { text: '貿易摩擦', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40' },
  MARTIAL_LAW: { text: '邊境戒嚴', cls: 'bg-rose-500/20 text-rose-300 border-rose-400/40' },
};

export default function DashboardPage() {
  const { userProfile, isSuperAdmin, activeEmpire } = useAuth();
  const { config, usersList } = useEmpire();
  const [chronicles, setChronicles] = useState([]);
  const [newsList, setNewsList] = useState([]);

  useEffect(() => {
    const unsubChr = onValue(query(ref(db, 'chronicles'), limitToLast(6)), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setChronicles(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const unsubNews = onValue(query(ref(db, 'news'), limitToLast(4)), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setNewsList(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => {
      unsubChr();
      unsubNews();
    };
  }, []);

  const activeUsers = usersList.filter((u) => u.status === 'ACTIVE');
  const cePop = activeUsers.filter((u) => u.empire === 'CE' || u.dualCitizenship).length;
  const wePop = activeUsers.filter((u) => u.empire === 'WE' || u.dualCitizenship).length;
  const diplo = DIPLO_BADGE[config?.diplomacy?.status || 'ALLIANCE'] || DIPLO_BADGE.ALLIANCE;
  const myEmp = config?.empires?.[userProfile?.empire || activeEmpire];

  const shortcuts = [
    { to: '/civil-registry', title: '戶政與移民署', desc: '數位身分證・電子護照・簽證', icon: IdCard },
    { to: '/diplomacy', title: '外交與通訊部', desc: '加密聊天・外交大廳・條約館', icon: Globe2 },
    { to: '/defense', title: '國防部與軍事', desc: '軍人證・軍階・DEFCON 戒嚴', icon: Shield },
    { to: '/finance', title: '財政與中央銀行', desc: '轉帳・外匯・土地房產商城', icon: Landmark },
    { to: '/justice-cabinet', title: '司法・內閣・榮譽', icon: Scale },
    { to: '/culture-territory', title: '文化・新聞・領土', desc: '憲法・日報・互動領土地圖', icon: Map },
    { to: '/statistics', title: '國家統計局', desc: '雙國 GDP 與人口國力大數據', icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <GlassCard accent className="relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <EmpireEmblem empire={activeEmpire} type="emblem" className="w-16 h-16 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono text-amber-300">{myEmp?.nameEn}</span>
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${diplo.cls}`}>
                  邦交：{diplo.text}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-white/10 text-slate-200">
                  DEFCON {config?.defcon?.level ?? 5}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                歡迎蒞臨政務總樞紐，{userProfile?.displayName}
              </h1>
              <p className="text-xs text-slate-300 mt-1">
                國民編號：{userProfile?.citizenId} ｜ 官職：{userProfile?.officialTitle} ｜ 榮譽值：
                {userProfile?.honorPoints ?? 100}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-right">
              <p className="text-[11px] text-slate-400">張幣餘額 (CED)</p>
              <p className="text-lg font-black text-amber-300 font-mono">
                {(userProfile?.balances?.CED ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-right">
              <p className="text-[11px] text-slate-400">吳幣餘額 (WED)</p>
              <p className="text-lg font-black text-rose-300 font-mono">
                {(userProfile?.balances?.WED ?? 0).toLocaleString()}
              </p>
            </div>
            {isSuperAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-rose-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
              >
                <Crown className="w-4 h-4" /> 進入總控台
              </Link>
            )}
          </div>
        </div>
      </GlassCard>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>大張帝國人口</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">{cePop}</p>
          <p className="text-[11px] text-slate-400 mt-1">國庫：{(config?.treasury?.CED ?? 0).toLocaleString()} CED</p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>大吳帝國人口</span>
            <Users className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">{wePop}</p>
          <p className="text-[11px] text-slate-400 mt-1">國庫：{(config?.treasury?.WED ?? 0).toLocaleString()} WED</p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>即時匯率 (CED → WED)</span>
            <Sparkles className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">
            1 : {config?.exchangeRate?.CED_TO_WED ?? 1}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            稅率：{((config?.exchangeRate?.taxRate ?? 0.05) * 100).toFixed(1)}%
          </p>
        </GlassCard>

        <GlassCard className="p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>待審核入籍申請</span>
            <IdCard className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">
            {usersList.filter((u) => u.status === 'PENDING').length}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            {isSuperAdmin ? '請至總控台審核發證' : '由最高管理員統籌發證'}
          </p>
        </GlassCard>
      </div>

      {/* Eight Ministries Grid */}
      <div>
        <h2 className="text-sm font-bold text-slate-300 mb-3">核心部會政務入口</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link key={s.to} to={s.to}>
                <GlassCard className="h-full hover:border-amber-400/50 transition group p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-300 group-hover:scale-110 transition">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-white text-sm">{s.title}</h3>
                  </div>
                  <p className="text-xs text-slate-400">{s.desc || '內閣奏摺・勳章・法院・公投・密報'}</p>
                </GlassCard>
              </Link>
            );
          })}
        </div>
      </div>

      {/* News + Chronicles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-white flex items-center gap-2 text-sm">
              <Newspaper className="w-4 h-4 text-amber-400" /> 最新帝國官方日報
            </h2>
            <Link to="/culture-territory" className="text-xs text-amber-300 hover:underline">
              查看全部
            </Link>
          </div>
          {newsList.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">尚無最新官方新聞</p>
          ) : (
            <div className="space-y-3">
              {newsList.map((n) => (
                <div key={n.id} className="rounded-xl bg-white/5 border border-white/10 p-3">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="text-amber-300 font-semibold">{n.empire} 日報</span>
                    <span>{formatTimeAgo(n.createdAt)}</span>
                  </div>
                  <p className="text-sm font-bold text-white mt-1">{n.title}</p>
                  <p className="text-xs text-slate-300 mt-1 line-clamp-2">{n.content}</p>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-white flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4 text-sky-400" /> 雙帝國即時編年史
            </h2>
            <Link to="/culture-territory" className="text-xs text-amber-300 hover:underline">
              完整時間軸
            </Link>
          </div>
          {chronicles.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">系統事件將自動寫入國家編年史</p>
          ) : (
            <div className="space-y-2.5">
              {chronicles.map((c) => (
                <div key={c.id} className="flex items-start gap-3 rounded-xl bg-white/5 border border-white/5 p-2.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/20 text-amber-300 shrink-0 mt-0.5">
                    {c.empire}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white">{c.title}</p>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{c.description}</p>
                  </div>
                  <span className="text-[10px] text-slate-500 shrink-0">{formatTimeAgo(c.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
