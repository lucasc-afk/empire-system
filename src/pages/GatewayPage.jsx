import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, KeyRound, ShieldCheck, UserPlus, ArrowRight, Globe2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import { formatGregorianDate, formatImperialEra } from '../utils/era';
import EmpireEmblem from '../components/common/EmpireEmblem';
import AnthemPlayer from '../components/layout/AnthemPlayer';
import ImageUploader from '../components/common/ImageUploader';

export default function GatewayPage() {
  const { gatewayEmpire, setGatewayEmpire, loginWithAccount, registerCitizen } = useAuth();
  const { config, addToast } = useEmpire();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [birthDate, setBirthDate] = useState('2000-01-01');
  const [city, setCity] = useState('');
  const [genderNote, setGenderNote] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [verifySearch, setVerifySearch] = useState('');

  const selectedEmp = config?.empires?.[gatewayEmpire] || config?.empires?.CE;
  const greg = formatGregorianDate();
  const eraStr = formatImperialEra(selectedEmp?.foundingDate, selectedEmp?.eraName);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!account.trim() || !password) {
      addToast('請輸入帳號與密碼', 'error');
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithAccount({ account, password, empire: gatewayEmpire });
        addToast('身分驗證成功，正在進入帝國系統...', 'success');
      } else {
        if (!displayName.trim() || !city.trim() || !birthDate) {
          addToast('請完整填寫姓名、出生日期與所屬城市', 'error');
          setSubmitting(false);
          return;
        }
        await registerCitizen({
          account,
          password,
          empire: gatewayEmpire,
          displayName,
          birthDate,
          city,
          genderNote,
          avatarUrl,
          bio,
        });
        addToast('入籍申請已送出！請於待審核大廳等候最高管理員核准。', 'success');
      }
    } catch (err) {
      addToast(err.message || '驗證失敗，請檢查帳密或網路連線', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Top Status Bar */}
      <div className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 glass-panel rounded-2xl px-4 py-3 z-10">
        <div className="flex items-center gap-3">
          <Globe2 className="w-5 h-5 text-amber-400" />
          <div>
            <p className="text-xs font-mono text-slate-300">
              {greg.dateStr} {greg.timeStr} ・ <span className="text-amber-300">{eraStr}</span>
            </p>
            <p className="text-[11px] text-slate-400">雙帝國邊境大廳 (IMPERIAL BORDER GATEWAY)</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AnthemPlayer targetEmpire={gatewayEmpire} />
          <div className="hidden md:flex items-center gap-1 bg-white/5 border border-white/10 rounded-xl px-2 py-1">
            <input
              type="text"
              value={verifySearch}
              onChange={(e) => setVerifySearch(e.target.value)}
              placeholder="證件驗真 ID (如 CE-2026-0001)"
              className="bg-transparent text-xs text-slate-200 focus:outline-none w-44"
            />
            {verifySearch.trim() && (
              <Link
                to={`/verify/${verifySearch.trim()}`}
                className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold"
              >
                查驗
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl w-full mx-auto my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start z-10">
        {/* Left: Empire Selection */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/30 mb-3">
              <Crown className="w-3.5 h-3.5" /> CHANG EMPIRE & WU EMPIRE
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              雙帝國超級政務系統
            </h1>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              請先選擇您效忠或欲申請入籍的帝國陣營，畫面主題色與國歌播放器將即時切換。
              系統採免信箱虛擬網域認證，登入後即可存取八大部會數位政務。
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {['CE', 'WE'].map((code) => {
              const emp = config?.empires?.[code];
              const selected = gatewayEmpire === code;
              const isWE = code === 'WE';
              return (
                <motion.button
                  key={code}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setGatewayEmpire(code)}
                  className={`text-left rounded-2xl p-5 border-2 transition relative overflow-hidden ${
                    selected
                      ? isWE
                        ? 'bg-gradient-to-br from-[#2B0C14]/95 to-[#120709]/95 border-rose-500 shadow-[0_0_32px_rgba(225,29,72,0.35)]'
                        : 'bg-gradient-to-br from-[#0D213F]/95 to-[#061020]/95 border-amber-400 shadow-[0_0_32px_rgba(212,175,55,0.32)]'
                      : 'glass-panel border-white/10 opacity-80 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <EmpireEmblem empire={code} type="flag" className="w-16 h-10 rounded-lg shadow" />
                    <EmpireEmblem empire={code} type="emblem" className="w-11 h-11" />
                  </div>
                  <p className="text-[11px] font-mono tracking-widest text-slate-400">{emp?.nameEn}</p>
                  <h2 className="text-xl font-black text-white mt-0.5">{emp?.nameZh}</h2>
                  <p className="text-xs text-slate-300 mt-1">{emp?.motto}</p>

                  <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-2 text-[11px]">
                    <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200 font-mono">
                      代碼 {emp?.code}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-slate-200">
                      貨幣 {emp?.currencyName} ({emp?.currencyCode})
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/10 text-amber-300 font-mono">
                      {emp?.domain}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Right: Auth Card */}
        <div className="lg:col-span-5 glass-panel-accent rounded-2xl p-6">
          <div className="flex rounded-xl bg-slate-900/80 p-1 border border-white/10 mb-5">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'login' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <KeyRound className="w-4 h-4" /> 公民／官員登入
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition ${
                mode === 'register' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="w-4 h-4" /> 申請入籍註冊
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                帝國帳號（免填信箱，系統自動補上 {selectedEmp?.domain}）
              </label>
              <div className="flex items-center rounded-xl bg-slate-900/80 border border-white/15 focus-within:border-amber-400">
                <input
                  type="text"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="例如：zhang001 或管理員完整信箱"
                  className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-white focus:outline-none"
                  required
                />
                {!account.includes('@') && (
                  <span className="pr-3 text-xs font-mono text-amber-300/80">
                    {selectedEmp?.domain}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">密碼（至少 6 碼）</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                required
              />
            </div>

            {mode === 'register' && (
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">顯示姓名 *</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="例：張子龍"
                      className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">出生日期 *</label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">所屬城市 *</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="例：金龍港 / 曜石城"
                      className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">性別／備註</label>
                    <input
                      type="text"
                      value={genderNote}
                      onChange={(e) => setGenderNote(e.target.value)}
                      placeholder="男 / 女 / 專長備註"
                      className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <ImageUploader
                  label="公民大頭貼（上傳至 ImgBB）"
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                />

                <div>
                  <label className="block text-xs text-slate-300 mb-1">自我介紹</label>
                  <textarea
                    rows={2}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="簡述您的專長、經歷或入籍宣言..."
                    className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-sm shadow-lg transition disabled:opacity-50"
            >
              <span>
                {submitting
                  ? '連線帝國樞密院中...'
                  : mode === 'login'
                  ? `登入 ${selectedEmp?.nameZh}`
                  : `提交 ${selectedEmp?.nameZh} 入籍申請`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Firebase 即時加密連線
            </span>
            <span>新註冊須經最高管理員核准發證</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-slate-500 z-10">
        CHANG EMPIRE & WU EMPIRE SUPER GOVERNMENT SYSTEM・雙帝國聯合開發
      </footer>
    </div>
  );
}
