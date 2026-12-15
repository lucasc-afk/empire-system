import React, { useEffect, useState } from 'react';
import { AlertTriangle, Award, CheckSquare, PlusCircle, Shield, Swords } from 'lucide-react';
import { onValue, push, ref, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import MilitaryIdCard from '../components/documents/MilitaryIdCard';
import { logChronicle } from '../utils/helpers';

const BRANCH_NAMES = {
  ARMY: '陸軍',
  NAVY: '海軍',
  AIR_FORCE: '空軍',
  ROYAL_GUARD: '皇家禁衛軍',
  NONE: '預備役 / 文職',
};

export default function DefensePage() {
  const { authUser, userProfile, isSuperAdmin } = useAuth();
  const { config, usersList, addToast } = useEmpire();
  const [tab, setTab] = useState('id'); // id | ranks | readiness
  const [orders, setOrders] = useState([]);
  const [orderTitle, setOrderTitle] = useState('');
  const [orderDesc, setOrderDesc] = useState('');
  const [orderEmpire, setOrderEmpire] = useState('BOTH');

  useEffect(() => {
    const unsub = onValue(ref(db, 'militaryOrders'), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setOrders(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => unsub();
  }, []);

  const ranksList = Object.values(config?.ranks || {}).sort((a, b) => (a.order || 0) - (b.order || 0));
  const activeMilitaryUsers = usersList.filter(
    (u) => u.status === 'ACTIVE' && u.military?.branch && u.military.branch !== 'NONE'
  );

  const handleSetDefcon = async (level, martialLaw) => {
    if (!isSuperAdmin) return;
    await update(ref(db, 'config/defcon'), {
      level,
      martialLaw,
      announcement: martialLaw
        ? `最高統帥部發布 DEFCON ${level} 全國戒嚴令！鎖定跨國簽證與外交大廳。`
        : `戰備狀態更新為 DEFCON ${level}，解除戒嚴。`,
    });
    await logChronicle({
      empire: 'BOTH',
      category: 'DEFENSE',
      title: `戰備等級調整為 DEFCON ${level}${martialLaw ? '（戒嚴啟動）' : ''}`,
      description: '由最高管理員調整雙帝國國防戰備狀態。',
    });
    addToast(`戰備已切換為 DEFCON ${level}`, 'success');
  };

  const handlePublishOrder = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin || !orderTitle.trim()) return;
    const newRef = push(ref(db, 'militaryOrders'));
    await set(newRef, {
      id: newRef.key,
      title: orderTitle.trim(),
      description: orderDesc.trim(),
      empire: orderEmpire,
      completedBy: {},
      createdAt: Date.now(),
    });
    setOrderTitle('');
    setOrderDesc('');
    addToast('動員令／軍演任務已下達', 'success');
  };

  const toggleMissionComplete = async (order) => {
    if (!authUser) return;
    const done = Boolean(order.completedBy?.[authUser.uid]);
    await update(ref(db, `militaryOrders/${order.id}/completedBy`), {
      [authUser.uid]: done ? null : { name: userProfile?.displayName, at: Date.now() },
    });
    addToast(done ? '已取消任務回報' : '已完成軍事任務報到！', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">國防部與軍事編制</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            陸海空暨皇家禁衛軍・自創軍階系統・軍人數位身分證・DEFCON 戒嚴與動員令
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'id', label: '軍籍與軍人證', icon: Shield },
            { id: 'ranks', label: '自創軍階編制', icon: Award },
            { id: 'readiness', label: '戰備戒嚴與動員', icon: Swords },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === t.id ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'id' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-7">
            <h2 className="text-lg font-bold text-white mb-4">我的數位軍人身分證</h2>
            <MilitaryIdCard user={userProfile} />
          </GlassCard>

          <GlassCard className="lg:col-span-5 space-y-3">
            <h2 className="text-lg font-bold text-white">現役軍職官兵名冊</h2>
            {activeMilitaryUsers.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">尚無授階現役軍人</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {activeMilitaryUsers.map((u) => {
                  const r = config?.ranks?.[u.military?.rankId];
                  return (
                    <div
                      key={u.uid}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{u.displayName}</p>
                        <p className="text-slate-400">
                          {u.empire} ・ {BRANCH_NAMES[u.military?.branch] || '軍職'} ・ {u.military?.serviceNo}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                        {r?.name || '士兵'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {tab === 'ranks' && (
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">帝國自創軍階系統一覽</h2>
            <span className="text-xs text-slate-400">最高管理員可於總控台隨時新增或上傳肩章</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ranksList.map((r) => {
              const count = activeMilitaryUsers.filter((u) => u.military?.rankId === r.id).length;
              return (
                <div
                  key={r.id}
                  className="flex items-center gap-3.5 rounded-xl bg-white/5 border border-white/10 p-4"
                >
                  {r.insigniaUrl && (
                    <img
                      src={r.insigniaUrl}
                      alt={r.name}
                      className="w-14 h-14 rounded-xl object-contain bg-black/40 border border-amber-400/30 p-1"
                    />
                  )}
                  <div>
                    <span className="text-[10px] font-mono text-amber-300">階級序列 #{r.order}</span>
                    <h3 className="text-sm font-bold text-white">{r.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">現役人數：{count} 人</p>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {tab === 'readiness' && (
        <div className="space-y-5">
          <GlassCard accent>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                  <h2 className="text-lg font-black text-white">
                    當前戰備等級：DEFCON {config?.defcon?.level ?? 5}
                  </h2>
                  {config?.defcon?.martialLaw && (
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-bold">
                      全國戒嚴中
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-1">{config?.defcon?.announcement}</p>
              </div>

              {isSuperAdmin && (
                <div className="flex flex-wrap gap-2">
                  {[5, 4, 3, 2, 1].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => handleSetDefcon(lv, lv <= 2)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        config?.defcon?.level === lv
                          ? 'bg-rose-600 text-white border-rose-400'
                          : 'bg-white/5 text-slate-300 border-white/15 hover:bg-white/10'
                      }`}
                    >
                      DEFCON {lv}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      handleSetDefcon(config?.defcon?.level ?? 5, !config?.defcon?.martialLaw)
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-slate-950"
                  >
                    {config?.defcon?.martialLaw ? '解除戒嚴' : '手動啟動戒嚴'}
                  </button>
                </div>
              )}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {isSuperAdmin && (
              <GlassCard className="lg:col-span-5">
                <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                  <PlusCircle className="w-4 h-4 text-amber-400" /> 發布動員令／聯合軍演
                </h3>
                <form onSubmit={handlePublishOrder} className="space-y-3">
                  <input
                    type="text"
                    value={orderTitle}
                    onChange={(e) => setOrderTitle(e.target.value)}
                    placeholder="任務標題（例如：海峽聯合防空演習）"
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                    required
                  />
                  <select
                    value={orderEmpire}
                    onChange={(e) => setOrderEmpire(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    <option value="BOTH">雙帝國聯合軍演</option>
                    <option value="CE">僅大張帝國動員</option>
                    <option value="WE">僅大吳帝國動員</option>
                  </select>
                  <textarea
                    rows={3}
                    value={orderDesc}
                    onChange={(e) => setOrderDesc(e.target.value)}
                    placeholder="任務細節與集合要求..."
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm"
                  >
                    下達軍事指令
                  </button>
                </form>
              </GlassCard>
            )}

            <GlassCard className={isSuperAdmin ? 'lg:col-span-7' : 'lg:col-span-12'}>
              <h3 className="text-base font-bold text-white mb-3">全國動員令與聯合軍演任務清單</h3>
              {orders.length === 0 ? (
                <p className="text-xs text-slate-400 py-8 text-center">目前無動員令任務</p>
              ) : (
                <div className="space-y-3">
                  {orders.map((ord) => {
                    const isDone = Boolean(ord.completedBy?.[authUser?.uid]);
                    const doneCount = Object.keys(ord.completedBy || {}).length;
                    return (
                      <div
                        key={ord.id}
                        className="rounded-xl bg-white/5 border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                              {ord.empire}
                            </span>
                            <h4 className="font-bold text-white text-sm">{ord.title}</h4>
                          </div>
                          <p className="text-xs text-slate-300 mt-1">{ord.description}</p>
                          <p className="text-[11px] text-slate-400 mt-1">
                            已完成報到官兵：{doneCount} 人
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleMissionComplete(ord)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${
                            isDone
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-white/10 hover:bg-white/15 text-white'
                          }`}
                        >
                          <CheckSquare className="w-4 h-4" />
                          {isDone ? '已完成報到' : '回報任務完成'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
