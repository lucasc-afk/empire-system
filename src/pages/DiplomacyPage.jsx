import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCheck,
  FileSignature,
  Globe2,
  Lock,
  MessageCircle,
  Send,
  ShieldAlert,
  Stamp,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { limitToLast, onValue, push, query, ref, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import ImageUploader from '../components/common/ImageUploader';
import { logChronicle, sendNotification } from '../utils/helpers';

const DIPLO_OPTIONS = [
  { value: 'ALLIANCE', label: '戰略同盟', color: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15' },
  { value: 'NORMAL', label: '邦交正常', color: 'text-sky-300 border-sky-400/40 bg-sky-500/15' },
  { value: 'FRICTION', label: '貿易摩擦', color: 'text-amber-300 border-amber-400/40 bg-amber-500/15' },
  { value: 'MARTIAL_LAW', label: '邊境戒嚴', color: 'text-rose-300 border-rose-400/40 bg-rose-500/15' },
];

export default function DiplomacyPage() {
  const { authUser, userProfile, isSuperAdmin, activeEmpire } = useAuth();
  const { config, usersList, usersMap, addToast } = useEmpire();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState('chat'); // chat | status | treaties
  const [channelType, setChannelType] = useState('DOMESTIC'); // DOMESTIC | DIPLOMATIC | DM
  const [dmTargetUid, setDmTargetUid] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [chatImg, setChatImg] = useState('');
  const bottomRef = useRef(null);

  // Treaties
  const [treaties, setTreaties] = useState([]);
  const [treatyTitle, setTreatyTitle] = useState('');
  const [treatyContent, setTreatyContent] = useState('');

  useEffect(() => {
    const dmParam = searchParams.get('dm');
    if (dmParam) {
      setTab('chat');
      setChannelType('DM');
      setDmTargetUid(dmParam);
    }
  }, [searchParams]);

  const activeUsers = useMemo(
    () => usersList.filter((u) => u.status === 'ACTIVE' && u.uid !== authUser?.uid),
    [usersList, authUser]
  );

  useEffect(() => {
    if (!dmTargetUid && activeUsers.length > 0) {
      setDmTargetUid(activeUsers[0].uid);
    }
  }, [activeUsers, dmTargetUid]);

  const domesticEmpire = isSuperAdmin ? activeEmpire : userProfile?.empire || 'CE';
  const channelId = useMemo(() => {
    if (channelType === 'DOMESTIC') return `DOMESTIC_${domesticEmpire}`;
    if (channelType === 'DIPLOMATIC') return 'DIPLOMATIC_HALL';
    if (!authUser || !dmTargetUid) return '';
    return `DM_${[authUser.uid, dmTargetUid].sort().join('_')}`;
  }, [channelType, domesticEmpire, authUser, dmTargetUid]);

  const isDiploLocked =
    channelType === 'DIPLOMATIC' &&
    (config?.defcon?.martialLaw || config?.isolation?.isolateDiplomacy) &&
    !isSuperAdmin;

  // Listen to messages
  useEffect(() => {
    if (!channelId) {
      setMessages([]);
      return;
    }
    const qRef = query(ref(db, `chats/${channelId}`), limitToLast(80));
    const unsub = onValue(qRef, (snap) => {
      const val = snap.exists() ? snap.val() : {};
      const list = Object.values(val).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setMessages(list);

      // Mark unread messages as read
      if (authUser) {
        const updates = {};
        list.forEach((m) => {
          if (m.senderUid !== authUser.uid && !m.readBy?.[authUser.uid]) {
            updates[`chats/${channelId}/${m.id}/readBy/${authUser.uid}`] = Date.now();
          }
        });
        if (Object.keys(updates).length > 0) {
          update(ref(db), updates).catch(() => {});
        }
      }
    });
    return () => unsub();
  }, [channelId, authUser]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Listen treaties
  useEffect(() => {
    const unsub = onValue(ref(db, 'treaties'), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setTreaties(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => unsub();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (isDiploLocked) {
      addToast('戒嚴或外交隔離期間，外交大廳已鎖定！', 'error');
      return;
    }
    if (!text.trim() && !chatImg) return;
    if (!channelId || !authUser) return;

    const msgRef = push(ref(db, `chats/${channelId}`));
    await set(msgRef, {
      id: msgRef.key,
      senderUid: authUser.uid,
      senderName: userProfile?.displayName || '帝國公民',
      senderEmpire: userProfile?.empire || 'CE',
      senderAvatar: userProfile?.avatarUrl || '',
      senderGlow: userProfile?.activeChatGlow || '',
      senderTitle: userProfile?.customTitle || userProfile?.officialTitle || '',
      text: text.trim(),
      imageUrl: chatImg,
      createdAt: Date.now(),
      readBy: { [authUser.uid]: Date.now() },
    });

    if (channelType === 'DM' && dmTargetUid) {
      await sendNotification(dmTargetUid, {
        type: 'DM',
        title: `來自 ${userProfile?.displayName} 的私訊`,
        message: text.trim() || '[傳送了一張圖片]',
        link: `/diplomacy?dm=${authUser.uid}`,
      });
    }

    setText('');
    setChatImg('');
  };

  const handleChangeDiploStatus = async (status) => {
    if (!isSuperAdmin) return;
    await update(ref(db, 'config/diplomacy'), { status });
    await logChronicle({
      empire: 'BOTH',
      category: 'DIPLOMACY',
      title: `雙國邦交狀態變更為：${DIPLO_OPTIONS.find((o) => o.value === status)?.label}`,
      description: '由最高管理員調整雙帝國邦交狀態儀表板。',
    });
    addToast('已更新雙帝國邦交狀態', 'success');
  };

  const handleDraftTreaty = async (e) => {
    e.preventDefault();
    if (!treatyTitle.trim() || !treatyContent.trim()) return;
    const newRef = push(ref(db, 'treaties'));
    await set(newRef, {
      id: newRef.key,
      title: treatyTitle.trim(),
      content: treatyContent.trim(),
      drafterUid: authUser.uid,
      drafterName: userProfile?.displayName,
      status: 'DRAFT',
      ceSeal: false,
      weSeal: false,
      createdAt: Date.now(),
    });
    setTreatyTitle('');
    setTreatyContent('');
    addToast('條約草案已提交，待最高管理員加蓋雙國國璽生效', 'success');
  };

  const handleSealTreaty = async (treaty) => {
    if (!isSuperAdmin) return;
    await update(ref(db, `treaties/${treaty.id}`), {
      status: 'EFFECTIVE',
      ceSeal: true,
      weSeal: true,
      sealedAt: Date.now(),
    });
    await logChronicle({
      empire: 'BOTH',
      category: 'TREATY',
      title: `正式簽署條約：《${treaty.title}》`,
      description: '已加蓋大張帝國與大吳帝國電子國璽，條約正式生效並永久存檔。',
    });
    addToast(`《${treaty.title}》已加蓋雙國電子國璽生效！`, 'success');
  };

  const currentDiplo =
    DIPLO_OPTIONS.find((o) => o.value === config?.diplomacy?.status) || DIPLO_OPTIONS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">外交與通訊部</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            本國加密頻道・雙帝國外交大廳・1對1私訊專線・邦交儀表板・條約簽署館
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'chat', label: '即時通訊聊天室', icon: MessageCircle },
            { id: 'status', label: '兩國邦交儀表板', icon: Globe2 },
            { id: 'treaties', label: '條約簽署館', icon: FileSignature },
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

      {/* Tab 1: Realtime Chat */}
      {tab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Channels sidebar */}
          <GlassCard className="lg:col-span-4 space-y-3 p-4">
            <h2 className="text-sm font-bold text-white">通訊頻道</h2>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setChannelType('DOMESTIC')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border transition ${
                  channelType === 'DOMESTIC'
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                🔒 本國加密頻道 ({domesticEmpire})
              </button>

              <button
                type="button"
                onClick={() => setChannelType('DIPLOMATIC')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-between ${
                  channelType === 'DIPLOMATIC'
                    ? 'bg-sky-500/20 border-sky-400/50 text-sky-200'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                <span>🌐 雙帝國外交大廳</span>
                {(config?.defcon?.martialLaw || config?.isolation?.isolateDiplomacy) && (
                  <Lock className="w-3.5 h-3.5 text-rose-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setChannelType('DM')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border transition ${
                  channelType === 'DM'
                    ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                    : 'bg-white/5 border-white/10 text-slate-300'
                }`}
              >
                ✉️ 一對一私訊專線
              </button>
            </div>

            {channelType === 'DM' && (
              <div className="pt-2 border-t border-white/10 space-y-2">
                <p className="text-[11px] text-slate-400">選擇私聊對象：</p>
                <div className="max-h-60 overflow-y-auto space-y-1 pr-1">
                  {activeUsers.map((u) => (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => setDmTargetUid(u.uid)}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs transition ${
                        dmTargetUid === u.uid
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-white/5 text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                      <span className="truncate">{u.displayName}</span>
                      <span className="ml-auto text-[10px] opacity-75">{u.empire}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Chat window */}
          <GlassCard className="lg:col-span-8 flex flex-col h-[560px] p-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="text-sm font-bold text-white">
                {channelType === 'DOMESTIC'
                  ? `本國加密頻道 (${domesticEmpire})`
                  : channelType === 'DIPLOMATIC'
                  ? '雙帝國聯合外交大廳'
                  : `私訊專線：${usersMap[dmTargetUid]?.displayName || '請選擇對象'}`}
              </div>
              <span className="text-[11px] text-emerald-400 font-mono">FIREBASE REALTIME SYNC</span>
            </div>

            {isDiploLocked ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 space-y-2">
                <ShieldAlert className="w-12 h-12 text-rose-400" />
                <h3 className="text-base font-bold text-rose-200">外交大廳目前已鎖定</h3>
                <p className="text-xs text-slate-400">
                  因雙國處於邊境戒嚴或管理員啟用了跨國外交隔離，暫停開放跨國即時對話。
                </p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
                  {messages.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-12">尚無訊息，發出第一則外交電報吧</p>
                  ) : (
                    messages.map((m) => {
                      const isMine = m.senderUid === authUser?.uid;
                      const readCount = Object.keys(m.readBy || {}).filter((id) => id !== m.senderUid).length;
                      return (
                        <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                          <div className="flex items-center gap-1.5 text-[11px] mb-1">
                            <span className={`font-bold text-slate-200 ${m.senderGlow || ''}`}>
                              {m.senderName}
                            </span>
                            {m.senderTitle && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                                {m.senderTitle}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(m.createdAt).toLocaleTimeString('zh-TW', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <div
                            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
                              isMine
                                ? 'bg-amber-500/25 border border-amber-400/40 text-white'
                                : 'bg-white/10 border border-white/10 text-slate-100'
                            }`}
                          >
                            {m.text && <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>}
                            {m.imageUrl && (
                              <img
                                src={m.imageUrl}
                                alt="chat attachment"
                                className="mt-2 rounded-xl max-h-56 object-contain border border-white/15"
                              />
                            )}
                          </div>
                          {isMine && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-slate-400 mt-0.5">
                              {readCount > 0 ? (
                                <>
                                  <CheckCheck className="w-3 h-3 text-sky-400" /> 已讀 ({readCount})
                                </>
                              ) : (
                                <>
                                  <Check className="w-3 h-3" /> 已送出
                                </>
                              )}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSend} className="pt-3 border-t border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <ImageUploader value={chatImg} onChange={setChatImg} label="" compact />
                    <input
                      type="text"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="輸入即時通訊訊息..."
                      className="flex-1 rounded-xl bg-slate-900/90 border border-white/15 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition"
                    >
                      <Send className="w-4 h-4" /> 發送
                    </button>
                  </div>
                </form>
              </>
            )}
          </GlassCard>
        </div>
      )}

      {/* Tab 2: Diplomatic Status Dashboard */}
      {tab === 'status' && (
        <GlassCard className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">兩國邦交狀態儀表板</h2>
              <p className="text-xs text-slate-400">{config?.diplomacy?.summary}</p>
            </div>
            <span className={`px-4 py-1.5 rounded-full text-sm font-black border ${currentDiplo.color}`}>
              當前邦交：{currentDiplo.label}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {DIPLO_OPTIONS.map((opt) => (
              <div
                key={opt.value}
                className={`rounded-xl p-4 border ${
                  config?.diplomacy?.status === opt.value
                    ? opt.color
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <p className="font-bold text-sm">{opt.label}</p>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => handleChangeDiploStatus(opt.value)}
                    className="mt-3 px-3 py-1 rounded-lg bg-black/40 hover:bg-black/60 text-xs text-white border border-white/15"
                  >
                    切換為此狀態
                  </button>
                )}
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Tab 3: Treaties */}
      {tab === 'treaties' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-5">
            <h2 className="text-lg font-bold text-white mb-3">起草雙帝國外交條約</h2>
            <form onSubmit={handleDraftTreaty} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">條約名稱</label>
                <input
                  type="text"
                  value={treatyTitle}
                  onChange={(e) => setTreatyTitle(e.target.value)}
                  placeholder="例如：《雙帝國自由通商與海峽安全協定》"
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">條約全文條款</label>
                <textarea
                  rows={5}
                  value={treatyContent}
                  onChange={(e) => setTreatyContent(e.target.value)}
                  placeholder="列出雙方權利義務、邊境通行與條約效期..."
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
              >
                提交條約草案（送請御批國璽）
              </button>
            </form>
          </GlassCard>

          <GlassCard className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-white">條約存檔館</h2>
            {treaties.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">尚無條約存檔</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {treaties.map((t) => (
                  <div key={t.id} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-white">{t.title}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          t.status === 'EFFECTIVE'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {t.status === 'EFFECTIVE' ? '雙國國璽已生效' : '草案待御批'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap">{t.content}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px] text-slate-400">
                      <span>起草人：{t.drafterName}</span>
                      <div className="flex items-center gap-2">
                        {t.ceSeal && <span className="text-amber-300">🏮 大張國璽</span>}
                        {t.weSeal && <span className="text-rose-300">🏮 大吳國璽</span>}
                        {isSuperAdmin && t.status !== 'EFFECTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleSealTreaty(t)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                          >
                            <Stamp className="w-3.5 h-3.5" /> 加蓋雙方電子國璽
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
