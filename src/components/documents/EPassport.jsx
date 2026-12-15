import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Stamp } from 'lucide-react';
import EmpireEmblem from '../common/EmpireEmblem';
import { exportElementAsPng } from '../../utils/exportImage';
import { useEmpire } from '../../contexts/EmpireContext';

const THEME_STYLES = {
  default: {
    label: '帝國標準護照',
    coverClass: 'from-slate-900 via-[#0A192F] to-slate-950 border-amber-400/50 text-amber-300',
  },
  'black-gold': {
    label: '黑金外交特使',
    coverClass: 'from-neutral-950 via-zinc-900 to-black border-amber-300 text-amber-200 shadow-[0_0_40px_rgba(212,175,55,0.28)]',
  },
  'crimson-royal': {
    label: '紅金皇室御賜',
    coverClass: 'from-[#2A050D] via-[#4C0519] to-[#130307] border-rose-400 text-rose-200 shadow-[0_0_40px_rgba(225,29,72,0.3)]',
  },
};

export default function EPassport({ user }) {
  const pageRef = useRef(null);
  const { config, addToast } = useEmpire();
  const [page, setPage] = useState(0); // 0: Cover, 1: Bio, 2: Honors, 3: Visas
  const [exporting, setExporting] = useState(false);

  if (!user) return null;

  const empireCode = user.empire === 'WE' ? 'WE' : 'CE';
  const emp = config?.empires?.[empireCode] || config?.empires?.CE;
  const theme = THEME_STYLES[user.activePassportTheme] || THEME_STYLES.default;
  const medalsMap = config?.medals || {};
  const userMedals = (user.medals || []).map((id) => medalsMap[id]).filter(Boolean);
  const visasStamped = user.visasStamped || [];

  const pages = ['封面頁', '個人資料頁', '勳章榮譽頁', '簽證蓋章頁'];

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportElementAsPng(
        pageRef.current,
        `${user.passportNo || user.displayName}-Passport-P${page + 1}.png`
      );
      addToast(`護照「${pages[page]}」已匯出 PNG`, 'success');
    } catch (err) {
      addToast(err.message || '護照匯出失敗', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl bg-white/5 border border-white/10 p-1">
          {pages.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setPage(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                page === idx
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => (p - 1 + 4) % 4)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setPage((p) => (p + 1) % 4)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition"
          >
            <Download className="w-4 h-4" />
            {exporting ? '匯出中...' : '匯出此頁 PNG'}
          </button>
        </div>
      </div>

      {/* Passport Render Area */}
      <div className="flex justify-center">
        <div
          ref={pageRef}
          className={`w-full max-w-md min-h-[460px] rounded-2xl border-2 p-6 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br ${
            page === 0
              ? theme.coverClass
              : 'from-slate-900 via-[#0F172A] to-slate-950 border-amber-400/35 text-slate-100'
          }`}
        >
          {page === 0 && (
            <>
              <div className="text-center space-y-1 pt-2">
                <p className="text-[11px] font-mono tracking-[0.35em] uppercase opacity-80">
                  {emp?.nameEn}
                </p>
                <h3 className="text-2xl font-black tracking-widest">{emp?.nameZh}</h3>
                <p className="text-xs tracking-[0.3em] opacity-80">電子護照 e-PASSPORT</p>
              </div>

              <div className="flex flex-col items-center my-6">
                <EmpireEmblem empire={empireCode} type="emblem" className="w-36 h-36 drop-shadow-2xl" />
                <span className="mt-4 px-3 py-1 rounded-full border border-current/30 text-[11px] font-mono">
                  {theme.label}
                </span>
              </div>

              <div className="text-center border-t border-current/20 pt-3 space-y-1">
                <p className="text-xs font-mono tracking-widest">NO. {user.passportNo || 'PENDING'}</p>
                <p className="text-[10px] opacity-70">生物特徵晶片與電子防偽認證</p>
              </div>
            </>
          )}

          {page === 1 && (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-4">
                  <span className="text-xs font-mono text-amber-300">PASSPORT DATA PAGE</span>
                  <span className="text-xs font-mono text-slate-300">{user.passportNo || 'PENDING'}</span>
                </div>

                <div className="flex gap-4 mb-4">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      crossOrigin="anonymous"
                      className="w-24 h-28 rounded-xl object-cover border border-amber-400/40"
                    />
                  ) : (
                    <div className="w-24 h-28 rounded-xl bg-slate-800 border border-white/15 flex items-center justify-center text-2xl font-bold text-amber-300">
                      {user.displayName?.[0]}
                    </div>
                  )}
                  <div className="space-y-1.5 text-xs flex-1">
                    <div>
                      <p className="text-[10px] text-slate-400">護照持有人 SURNAME / NAME</p>
                      <p className="text-base font-bold text-white">{user.displayName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">國民編號 CITIZEN ID</p>
                      <p className="font-mono text-amber-300">{user.citizenId || '尚未核發'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">出生日期 / 城市</p>
                      <p className="text-slate-200">
                        {user.birthDate} ・ {user.city}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-white/5 rounded-xl p-3 border border-white/10">
                  <div>
                    <p className="text-[10px] text-slate-400">所屬國籍</p>
                    <p className="font-semibold">
                      {user.dualCitizenship ? '雙帝國雙重國籍' : emp?.nameZh}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400">官職／爵位</p>
                    <p className="font-semibold text-amber-300">{user.officialTitle}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-[10px] text-slate-400">個人簡介</p>
                    <p className="text-slate-300 line-clamp-2">{user.bio || '效忠帝國，維護秩序。'}</p>
                  </div>
                </div>
              </div>

              {/* MRZ Machine Readable Zone */}
              <div className="mt-4 pt-3 border-t border-white/15 font-mono text-[10px] text-amber-200/85 tracking-widest leading-relaxed bg-black/30 p-2.5 rounded-lg">
                <div>P&lt;{empireCode}&lt;{(user.username || 'CITIZEN').toUpperCase()}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</div>
                <div>{(user.passportNo || 'P0000').replace(/-/g, '')}&lt;{(user.citizenId || '0000').replace(/-/g, '')}&lt;&lt;VALID</div>
              </div>
            </>
          )}

          {page === 2 && (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-4">
                  <span className="text-xs font-mono text-amber-300">HONORS & DECORATIONS</span>
                  <span className="text-xs text-slate-300">榮譽值：{user.honorPoints ?? 100}</span>
                </div>

                {userMedals.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 text-xs">
                    目前尚未獲頒帝國勳章，參與政務或軍事貢獻可由最高管理員授勳。
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userMedals.map((medal) => (
                      <div
                        key={medal.id}
                        className="flex items-center gap-3 rounded-xl bg-white/5 border border-amber-400/25 p-3"
                      >
                        <div className="text-2xl">{medal.icon || '🏅'}</div>
                        <div>
                          <p className="text-sm font-bold text-amber-200">{medal.name}</p>
                          <p className="text-xs text-slate-300">{medal.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-center text-[11px] text-slate-400 border-t border-white/10 pt-3">
                榮譽院認證印記 ・ {emp?.nameZh}
              </div>
            </>
          )}

          {page === 3 && (
            <>
              <div>
                <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-4">
                  <span className="text-xs font-mono text-amber-300">VISAS & IMMIGRATION STAMPS</span>
                  <span className="text-xs text-slate-400">{visasStamped.length} 枚章記</span>
                </div>

                {visasStamped.length === 0 ? (
                  <div className="py-16 text-center text-slate-400 text-xs">
                    尚無出入境電子海關簽證蓋章紀錄，可於戶政與移民署申請跨國簽證。
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 max-h-[320px] overflow-y-auto pr-1">
                    {visasStamped.map((stamp, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl border-2 border-dashed p-3 flex items-center justify-between ${
                          stamp.targetEmpire === 'WE'
                            ? 'border-rose-500/60 bg-rose-950/20'
                            : 'border-amber-400/60 bg-amber-950/20'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-black text-white">
                            {stamp.targetEmpire === 'WE' ? '大吳帝國入境許可' : '大張帝國入境許可'}
                          </p>
                          <p className="text-[11px] text-slate-300 mt-0.5">
                            事由：{stamp.purpose || '公務外交訪問'}
                          </p>
                          <p className="text-[10px] font-mono text-slate-400 mt-1">
                            核准日期：{stamp.approvedDate} ・ 簽證官：{stamp.officerName || '至高統治者'}
                          </p>
                        </div>
                        <Stamp
                          className={`w-8 h-8 shrink-0 ${
                            stamp.targetEmpire === 'WE' ? 'text-rose-400' : 'text-amber-300'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-center text-[11px] text-slate-400 border-t border-white/10 pt-3">
                雙帝國聯合海關自動核驗系統
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
