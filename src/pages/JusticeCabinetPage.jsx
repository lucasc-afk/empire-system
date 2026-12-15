import React, { useEffect, useState } from 'react';
import { Award, EyeOff, Gavel, ScrollText, Users, Vote } from 'lucide-react';
import { onValue, push, ref, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import WantedPoster from '../components/documents/WantedPoster';
import { formatTimeAgo } from '../utils/era';

export default function JusticeCabinetPage() {
  const { authUser, userProfile, isSuperAdmin } = useAuth();
  const { config, usersList, usersMap, addToast } = useEmpire();

  const [tab, setTab] = useState('cabinet'); // cabinet | memorials | honors | court | referendum | intel
  const [memorials, setMemorials] = useState([]);
  const [courtCases, setCourtCases] = useState([]);
  const [honorLogs, setHonorLogs] = useState([]);
  const [referendums, setReferendums] = useState([]);

  // Memorial form
  const [memTitle, setMemTitle] = useState('');
  const [memBody, setMemBody] = useState('');

  // Referendum form (Super Admin)
  const [refQuestion, setRefQuestion] = useState('');
  const [refOptionsText, setRefOptionsText] = useState('贊成\n反對\n棄權');

  // Intel form
  const [intelSubject, setIntelSubject] = useState('');
  const [intelBody, setIntelBody] = useState('');

  // Selected wanted poster preview
  const [selectedWantedUid, setSelectedWantedUid] = useState('');

  useEffect(() => {
    const u1 = onValue(ref(db, 'memorials'), (s) => {
      const v = s.exists() ? s.val() : {};
      setMemorials(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const u2 = onValue(ref(db, 'courtCases'), (s) => {
      const v = s.exists() ? s.val() : {};
      setCourtCases(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const u3 = onValue(ref(db, 'honorLogs'), (s) => {
      const v = s.exists() ? s.val() : {};
      setHonorLogs(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const u4 = onValue(ref(db, 'referendums'), (s) => {
      const v = s.exists() ? s.val() : {};
      setReferendums(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const activeUsers = usersList.filter((u) => u.status === 'ACTIVE');
  const cabinetMembers = activeUsers.filter(
    (u) =>
      u.role === 'SUPER_ADMIN' ||
      u.role === 'MINISTER' ||
      (u.officialTitle && u.officialTitle !== '帝國公民' && u.officialTitle !== '入籍申請人')
  );
  const wantedUsers = activeUsers.filter((u) => u.wanted?.active);

  const handleSubmitMemorial = async (e) => {
    e.preventDefault();
    if (!memTitle.trim() || !memBody.trim()) return;
    const newRef = push(ref(db, 'memorials'));
    await set(newRef, {
      id: newRef.key,
      authorUid: authUser.uid,
      authorName: userProfile?.displayName,
      authorTitle: userProfile?.officialTitle,
      empire: userProfile?.empire || 'CE',
      title: memTitle.trim(),
      content: memBody.trim(),
      status: 'PENDING',
      imperialReply: '',
      createdAt: Date.now(),
    });
    setMemTitle('');
    setMemBody('');
    addToast('奏摺已呈送最高管理員御覽', 'success');
  };

  const handleCreateReferendum = async (e) => {
    e.preventDefault();
    if (!isSuperAdmin || !refQuestion.trim()) return;
    const options = refOptionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (options.length < 2) {
      addToast('至少需要 2 個公投選項', 'error');
      return;
    }
    const newRef = push(ref(db, 'referendums'));
    await set(newRef, {
      id: newRef.key,
      question: refQuestion.trim(),
      options,
      votes: {},
      closed: false,
      createdAt: Date.now(),
    });
    setRefQuestion('');
    addToast('全民公投已發起', 'success');
  };

  const handleVote = async (refItem, optionIndex) => {
    if (!authUser || refItem.closed) return;
    if (refItem.votes?.[authUser.uid] !== undefined) {
      addToast('您已參與過本項公投，無法重複投票', 'info');
      return;
    }
    await update(ref(db, `referendums/${refItem.id}/votes`), {
      [authUser.uid]: optionIndex,
    });
    addToast('投票成功！結果已即時更新', 'success');
  };

  const handleSubmitIntel = async (e) => {
    e.preventDefault();
    if (!intelSubject.trim() || !intelBody.trim()) return;
    const newRef = push(ref(db, 'intelReports'));
    await set(newRef, {
      id: newRef.key,
      subject: intelSubject.trim(),
      content: intelBody.trim(),
      // Intentionally anonymous — no UID stored
      createdAt: Date.now(),
    });
    setIntelSubject('');
    setIntelBody('');
    addToast('匿名密報已加密送達情報局，僅最高管理員可閱覽', 'success');
  };

  const medalsList = Object.values(config?.medals || {});
  const honorRanking = [...activeUsers].sort((a, b) => (b.honorPoints ?? 0) - (a.honorPoints ?? 0));
  const posterUser = usersMap[selectedWantedUid] || wantedUsers[0] || activeUsers[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">司法、內閣與榮譽院</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            內閣架構・奏摺御批・勳章榮譽值・帝國法院與通緝海報・全民公投・匿名密報箱
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'cabinet', label: '內閣架構', icon: Users },
            { id: 'memorials', label: '奏摺提案箱', icon: ScrollText },
            { id: 'honors', label: '勳章與榮譽', icon: Award },
            { id: 'court', label: '法院與通緝令', icon: Gavel },
            { id: 'referendum', label: '全民公投', icon: Vote },
            { id: 'intel', label: '匿名密報箱', icon: EyeOff },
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

      {/* Tab 1: Cabinet Organization Chart */}
      {tab === 'cabinet' && (
        <div className="space-y-5">
          <GlassCard accent className="text-center max-w-md mx-auto">
            <p className="text-[11px] font-mono text-amber-300">SUPREME SOVEREIGN</p>
            <h2 className="text-lg font-black text-white mt-1">唯一最高管理員・至高統治者</h2>
            <p className="text-xs text-slate-300 mt-1">掌理最終御批、條約國璽、任免授階與司法裁決</p>
          </GlassCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cabinetMembers.map((m) => (
              <GlassCard key={m.uid} className="flex items-center gap-3.5">
                {m.avatarUrl ? (
                  <img
                    src={m.avatarUrl}
                    alt={m.displayName}
                    className="w-12 h-12 rounded-xl object-cover border border-amber-400/40"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center font-bold text-amber-300">
                    {m.displayName?.[0]}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-white truncate">{m.displayName}</p>
                  <p className="text-xs text-amber-300 truncate">{m.officialTitle}</p>
                  <p className="text-[11px] text-slate-400">
                    {m.empire} ・ {m.citizenId}
                  </p>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Memorials (奏摺) */}
      {tab === 'memorials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-5">
            <h2 className="text-lg font-bold text-white mb-2">呈遞內閣奏摺／政務提案</h2>
            <p className="text-xs text-slate-400 mb-4">
              內閣官員與公民僅能提交提案，所有重大決議須經最高管理員御批核准方可生效。
            </p>
            <form onSubmit={handleSubmitMemorial} className="space-y-3">
              <input
                type="text"
                value={memTitle}
                onChange={(e) => setMemTitle(e.target.value)}
                placeholder="奏摺主旨（例：建請增建跨海鐵路預算）"
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                required
              />
              <textarea
                rows={5}
                value={memBody}
                onChange={(e) => setMemBody(e.target.value)}
                placeholder="詳述政務提案內容與預期效益..."
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                required
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
              >
                呈交御覽
              </button>
            </form>
          </GlassCard>

          <GlassCard className="lg:col-span-7">
            <h2 className="text-lg font-bold text-white mb-3">奏摺與御批紀錄</h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {memorials.map((m) => (
                <div key={m.id} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-sm">{m.title}</h3>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        m.status === 'APPROVED'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : m.status === 'REJECTED'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {m.status === 'APPROVED' ? '御批核准' : m.status === 'REJECTED' ? '御批駁回' : '候批中'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 whitespace-pre-wrap">{m.content}</p>
                  <p className="text-[11px] text-slate-400">
                    上奏人：{m.authorName} ({m.authorTitle}) ・ {formatTimeAgo(m.createdAt)}
                  </p>
                  {m.imperialReply && (
                    <div className="rounded-lg bg-amber-500/10 border border-amber-400/30 p-2.5 text-xs text-amber-200">
                      <span className="font-bold">最高管理員硃批：</span>
                      {m.imperialReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* Tab 3: Medals & Honor Points */}
      {tab === 'honors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-5 space-y-3">
            <h2 className="text-lg font-bold text-white">勳章與爵位殿堂</h2>
            {medalsList.map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-xl bg-white/5 border border-white/10 p-3">
                <span className="text-2xl">{m.icon || '🏅'}</span>
                <div>
                  <h3 className="font-bold text-amber-300 text-sm">{m.name}</h3>
                  <p className="text-xs text-slate-300">{m.description}</p>
                </div>
              </div>
            ))}
          </GlassCard>

          <GlassCard className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-white">公民榮譽信用排行榜與異動紀錄</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {honorRanking.slice(0, 8).map((u, idx) => (
                <div
                  key={u.uid}
                  className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs"
                >
                  <span>
                    <span className="font-mono text-amber-300 mr-2">#{idx + 1}</span>
                    <span className="font-bold text-white">{u.displayName}</span>
                  </span>
                  <span className="font-mono font-bold text-emerald-300">{u.honorPoints ?? 100} 分</span>
                </div>
              ))}
            </div>

            {honorLogs.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2 max-h-60 overflow-y-auto">
                {honorLogs.map((log) => (
                  <div key={log.id} className="flex justify-between text-xs bg-black/25 rounded-lg px-3 py-2">
                    <span className="text-slate-200">
                      {log.targetName} — {log.reason}
                    </span>
                    <span className={log.delta >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                      {log.delta >= 0 ? `+${log.delta}` : log.delta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Tab 4: Court & Wanted Poster */}
      {tab === 'court' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-white">帝國法院審判案件與良民紀錄</h2>
            {wantedUsers.length > 0 && (
              <div className="rounded-xl bg-rose-950/30 border border-rose-500/40 p-3 space-y-2">
                <p className="text-xs font-bold text-rose-300">現行通緝名單（點擊右側預覽海報）</p>
                <div className="flex flex-wrap gap-2">
                  {wantedUsers.map((w) => (
                    <button
                      key={w.uid}
                      type="button"
                      onClick={() => setSelectedWantedUid(w.uid)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600/30 border border-rose-400/40 text-xs font-bold text-white"
                    >
                      {w.displayName} ({w.citizenId})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {courtCases.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">目前無法院審判案件紀錄</p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto">
                {courtCases.map((c) => (
                  <div key={c.id} className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs">
                    <div className="flex justify-between font-bold text-white">
                      <span>被告：{c.targetName}</span>
                      <span className="text-rose-300">{c.verdict}</span>
                    </div>
                    <p className="text-slate-300 mt-1">{c.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">通緝海報預覽與匯出</h2>
              {isSuperAdmin && (
                <select
                  value={posterUser?.uid || ''}
                  onChange={(e) => setSelectedWantedUid(e.target.value)}
                  className="rounded-lg bg-slate-900 border border-white/15 px-2 py-1 text-xs text-white"
                >
                  {activeUsers.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {posterUser && (
              <WantedPoster
                user={posterUser}
                reason={posterUser.wanted?.reason || '帝國法院諭令傳喚'}
                reward={posterUser.wanted?.reward || 5000}
              />
            )}
          </GlassCard>
        </div>
      )}

      {/* Tab 5: Referendum */}
      {tab === 'referendum' && (
        <div className="space-y-5">
          {isSuperAdmin && (
            <GlassCard>
              <h2 className="text-base font-bold text-white mb-3">發起全民公投</h2>
              <form onSubmit={handleCreateReferendum} className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <input
                  type="text"
                  value={refQuestion}
                  onChange={(e) => setRefQuestion(e.target.value)}
                  placeholder="公投議題（例：是否調降雙國跨海貿易關稅？）"
                  className="md:col-span-6 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
                <textarea
                  rows={2}
                  value={refOptionsText}
                  onChange={(e) => setRefOptionsText(e.target.value)}
                  placeholder="每行一個選項"
                  className="md:col-span-4 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                />
                <button
                  type="submit"
                  className="md:col-span-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm py-2"
                >
                  發布公投
                </button>
              </form>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {referendums.map((r) => {
              const votesObj = r.votes || {};
              const totalVotes = Object.keys(votesObj).length;
              const myVote = authUser ? votesObj[authUser.uid] : undefined;

              return (
                <GlassCard key={r.id} className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white">{r.question}</h3>
                    <span className="text-xs text-slate-400">總票數：{totalVotes}</span>
                  </div>
                  <div className="space-y-2">
                    {(r.options || []).map((opt, idx) => {
                      const count = Object.values(votesObj).filter((v) => v === idx).length;
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                      const picked = myVote === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={myVote !== undefined || r.closed}
                          onClick={() => handleVote(r, idx)}
                          className={`w-full text-left rounded-xl p-2.5 border transition relative overflow-hidden ${
                            picked
                              ? 'border-amber-400 bg-amber-500/15'
                              : 'border-white/10 bg-white/5 hover:bg-white/10'
                          }`}
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-amber-500/20 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative z-10 flex justify-between text-xs font-semibold">
                            <span className="text-white">
                              {opt} {picked && '✓'}
                            </span>
                            <span className="font-mono text-amber-300">
                              {count} 票 ({pct}%)
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 6: Anonymous Intel Box */}
      {tab === 'intel' && (
        <GlassCard className="max-w-xl">
          <h2 className="text-lg font-bold text-white mb-2">帝國情報局匿名密報箱</h2>
          <p className="text-xs text-slate-400 mb-4">
            本表單採完全匿名投遞機制，系統不會儲存您的 UID 或姓名，僅最高管理員可於後台總控台解密閱覽。
          </p>
          <form onSubmit={handleSubmitIntel} className="space-y-3">
            <input
              type="text"
              value={intelSubject}
              onChange={(e) => setIntelSubject(e.target.value)}
              placeholder="密報代號或主題"
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
              required
            />
            <textarea
              rows={5}
              value={intelBody}
              onChange={(e) => setIntelBody(e.target.value)}
              placeholder="請詳細寫下異常情報或舉報線索..."
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
              required
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-sm"
            >
              加密匿名送出
            </button>
          </form>
        </GlassCard>
      )}
    </div>
  );
}
