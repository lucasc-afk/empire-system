import React, { useEffect, useState } from 'react';
import { BookOpen, IdCard, MessageSquare, Search, Stamp, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { onValue, push, ref, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import Modal from '../components/common/Modal';
import DigitalIdCard from '../components/documents/DigitalIdCard';
import EPassport from '../components/documents/EPassport';
import { formatTimeAgo } from '../utils/era';

export default function CivilRegistryPage() {
  const { authUser, userProfile } = useAuth();
  const { config, usersList, addToast } = useEmpire();
  const navigate = useNavigate();

  const [tab, setTab] = useState('directory'); // directory | id | passport | visa
  const [search, setSearch] = useState('');
  const [empireFilter, setEmpireFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState(null);

  // Visa / Immigration
  const [visas, setVisas] = useState([]);
  const [visaType, setVisaType] = useState('VISA'); // VISA | NATURALIZATION | DUAL_CITIZENSHIP
  const [targetEmpire, setTargetEmpire] = useState(userProfile?.empire === 'WE' ? 'CE' : 'WE');
  const [purpose, setPurpose] = useState('');

  useEffect(() => {
    const unsub = onValue(ref(db, 'visas'), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setVisas(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    return () => unsub();
  }, []);

  const activeUsers = usersList.filter((u) => u.status === 'ACTIVE');
  const filteredUsers = activeUsers.filter((u) => {
    const matchEmp =
      empireFilter === 'ALL' || u.empire === empireFilter || (u.dualCitizenship && empireFilter !== 'NONE');
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      (u.displayName || '').toLowerCase().includes(q) ||
      (u.citizenId || '').toLowerCase().includes(q) ||
      (u.city || '').toLowerCase().includes(q) ||
      (u.officialTitle || '').toLowerCase().includes(q);
    return matchEmp && matchQuery;
  });

  const isMartialLaw = Boolean(config?.defcon?.martialLaw);

  const handleApplyVisa = async (e) => {
    e.preventDefault();
    if (isMartialLaw && visaType === 'VISA') {
      addToast('目前處於戒嚴狀態，邊境電子簽證暫時鎖定！', 'error');
      return;
    }
    if (!purpose.trim()) {
      addToast('請填寫申請事由或說明', 'error');
      return;
    }

    const newRef = push(ref(db, 'visas'));
    await set(newRef, {
      id: newRef.key,
      uid: authUser.uid,
      applicantName: userProfile?.displayName,
      citizenId: userProfile?.citizenId,
      fromEmpire: userProfile?.empire,
      targetEmpire,
      type: visaType,
      purpose: purpose.trim(),
      status: 'PENDING',
      createdAt: Date.now(),
    });
    setPurpose('');
    addToast('簽證／移民申請已遞交至最高管理員總控台', 'success');
  };

  const switchPassportTheme = async (themeKey) => {
    if (!authUser) return;
    await update(ref(db, `users/${authUser.uid}`), { activePassportTheme: themeKey });
    addToast('已切換電子護照封面主題', 'success');
  };

  const ownedThemes = ['default'];
  if ((userProfile?.ownedItems || []).includes('passport_black_gold')) ownedThemes.push('black-gold');
  if ((userProfile?.ownedItems || []).includes('passport_crimson_royal')) ownedThemes.push('crimson-royal');

  const myVisas = visas.filter((v) => v.uid === authUser?.uid);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">戶政與移民署</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            雙帝國成員名錄・數位身分證・互動式電子護照・跨國簽證與歸化移民
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'directory', label: '雙帝國名錄', icon: Users },
            { id: 'id', label: '數位身分證', icon: IdCard },
            { id: 'passport', label: '電子護照', icon: BookOpen },
            { id: 'visa', label: '邊境簽證與移民', icon: Stamp },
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

      {/* Tab 1: Dual Empire Directory */}
      {tab === 'directory' && (
        <div className="space-y-4">
          <GlassCard className="p-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-2 rounded-xl bg-slate-900/80 border border-white/10 px-3 py-2">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜尋公民姓名、國民編號、城市或官職..."
                  className="w-full bg-transparent text-sm text-white focus:outline-none"
                />
              </div>
              <div className="inline-flex rounded-xl bg-slate-900/80 border border-white/10 p-1">
                {[
                  { k: 'ALL', l: '雙國全體' },
                  { k: 'CE', l: '大張 (CE)' },
                  { k: 'WE', l: '大吳 (WE)' },
                ].map((f) => (
                  <button
                    key={f.k}
                    type="button"
                    onClick={() => setEmpireFilter(f.k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      empireFilter === f.k ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                    }`}
                  >
                    {f.l}
                  </button>
                ))}
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredUsers.map((u) => (
              <GlassCard
                key={u.uid}
                className="hover:border-amber-400/40 transition cursor-pointer"
                onClick={() => setSelectedUser(u)}
              >
                <div className="flex items-start gap-3.5">
                  {u.avatarUrl ? (
                    <img
                      src={u.avatarUrl}
                      alt={u.displayName}
                      className="w-14 h-14 rounded-xl object-cover border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-800 flex items-center justify-center text-lg font-black text-amber-300 shrink-0">
                      {u.displayName?.[0]}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`font-bold text-white truncate ${u.activeChatGlow || ''}`}>
                        {u.displayName}
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          u.empire === 'WE'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {u.dualCitizenship ? 'CE/WE 雙籍' : u.empire}
                      </span>
                    </div>
                    <p className="text-xs text-amber-300 mt-0.5 truncate">
                      {u.customTitle ? `【${u.customTitle}】` : ''}
                      {u.officialTitle || '帝國公民'}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono mt-1">
                      {u.citizenId} ・ {u.city}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-300 mt-3 line-clamp-2">{u.bio || '尚無個人簡介'}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Digital ID */}
      {tab === 'id' && (
        <GlassCard>
          <h2 className="text-lg font-bold text-white mb-4">我的帝國數位身分證</h2>
          <DigitalIdCard user={userProfile} />
        </GlassCard>
      )}

      {/* Tab 3: e-Passport */}
      {tab === 'passport' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white">互動式電子護照</h2>
              <p className="text-xs text-slate-400">可翻頁檢視資料、勳章與海關章，並切換已於商城購得之封面主題</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">封面主題：</span>
              {ownedThemes.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => switchPassportTheme(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    (userProfile?.activePassportTheme || 'default') === t
                      ? 'bg-amber-500 text-slate-950 border-amber-400'
                      : 'bg-white/5 text-slate-300 border-white/10'
                  }`}
                >
                  {t === 'default' ? '標準' : t === 'black-gold' ? '黑金外交' : '紅金皇室'}
                </button>
              ))}
            </div>
          </div>

          <EPassport user={userProfile} />
        </GlassCard>
      )}

      {/* Tab 4: Visas & Immigration */}
      {tab === 'visa' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-3">申請跨國電子簽證／移民歸化</h2>
            {isMartialLaw && (
              <div className="mb-3 rounded-xl bg-rose-950/60 border border-rose-500/50 p-3 text-xs text-rose-200">
                目前處於邊境戒嚴狀態，跨國電子簽證申請已自動鎖定！
              </div>
            )}

            <form onSubmit={handleApplyVisa} className="space-y-3.5">
              <div>
                <label className="block text-xs text-slate-300 mb-1">申請類別</label>
                <select
                  value={visaType}
                  onChange={(e) => setVisaType(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                >
                  <option value="VISA">跨國電子簽證 (核准後於護照蓋章)</option>
                  <option value="NATURALIZATION">申請歸化轉籍 (更換主國籍)</option>
                  <option value="DUAL_CITIZENSHIP">申請雙重帝國國籍</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">目標帝國</label>
                <select
                  value={targetEmpire}
                  onChange={(e) => setTargetEmpire(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                >
                  <option value="CE">大張帝國 (CHANG EMPIRE)</option>
                  <option value="WE">大吳帝國 (WU EMPIRE)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">申請事由／說明</label>
                <textarea
                  rows={3}
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="例如：赴大吳帝國商務考察與條約協商..."
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isMartialLaw && visaType === 'VISA'}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm disabled:opacity-40 transition"
              >
                提交申請
              </button>
            </form>
          </GlassCard>

          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-3">我的簽證與移民申請紀錄</h2>
            {myVisas.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">尚無申請紀錄</p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {myVisas.map((v) => (
                  <div key={v.id} className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">
                        {v.type === 'VISA' ? '電子簽證' : v.type === 'NATURALIZATION' ? '歸化轉籍' : '雙重國籍'} → {v.targetEmpire}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          v.status === 'APPROVED'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : v.status === 'REJECTED'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {v.status === 'APPROVED' ? '已核准' : v.status === 'REJECTED' ? '已駁回' : '審核中'}
                      </span>
                    </div>
                    <p className="text-slate-300 mt-1">{v.purpose}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{formatTimeAgo(v.createdAt)}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* Citizen Public Profile Modal */}
      <Modal
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        title="公民公開檔案詳情"
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              {selectedUser.avatarUrl ? (
                <img
                  src={selectedUser.avatarUrl}
                  alt={selectedUser.displayName}
                  className="w-20 h-20 rounded-2xl object-cover border border-white/20"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center text-2xl font-bold text-amber-300">
                  {selectedUser.displayName?.[0]}
                </div>
              )}
              <div>
                <h3 className={`text-xl font-black text-white ${selectedUser.activeChatGlow || ''}`}>
                  {selectedUser.displayName}
                </h3>
                <p className="text-xs text-amber-300">
                  {selectedUser.customTitle ? `【${selectedUser.customTitle}】 ` : ''}
                  {selectedUser.officialTitle}
                </p>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  {selectedUser.citizenId} ・ {selectedUser.city}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white/5 rounded-xl p-3 border border-white/10">
              <div>
                <p className="text-slate-400">所屬國籍</p>
                <p className="text-white font-semibold">
                  {selectedUser.dualCitizenship
                    ? '雙帝國雙重國籍'
                    : selectedUser.empire === 'WE'
                    ? '大吳帝國'
                    : '大張帝國'}
                </p>
              </div>
              <div>
                <p className="text-slate-400">公民榮譽值</p>
                <p className="text-amber-300 font-bold">{selectedUser.honorPoints ?? 100}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">個人簡介</p>
                <p className="text-slate-200 mt-0.5">{selectedUser.bio || '暫無簡介'}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const uid = selectedUser.uid;
                  setSelectedUser(null);
                  navigate(`/diplomacy?dm=${uid}`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
              >
                <MessageSquare className="w-4 h-4" /> 發起一對一私訊
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
