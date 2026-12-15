import React, { useRef, useState } from 'react';
import { Download, Shield } from 'lucide-react';
import EmpireEmblem from '../common/EmpireEmblem';
import { exportElementAsPng } from '../../utils/exportImage';
import { useEmpire } from '../../contexts/EmpireContext';

const BRANCH_LABELS = {
  ARMY: '帝國陸軍 (ARMY)',
  NAVY: '帝國海軍 (NAVY)',
  AIR_FORCE: '帝國空軍 (AIR FORCE)',
  ROYAL_GUARD: '皇家禁衛軍 (ROYAL GUARD)',
  NONE: '預備役 / 文職',
};

export default function MilitaryIdCard({ user }) {
  const cardRef = useRef(null);
  const { config, addToast } = useEmpire();
  const [exporting, setExporting] = useState(false);

  if (!user) return null;

  const empireCode = user.empire === 'WE' ? 'WE' : 'CE';
  const ranksMap = config?.ranks || {};
  const rank = ranksMap[user.military?.rankId];
  const branchLabel = BRANCH_LABELS[user.military?.branch || 'NONE'] || '帝國武裝力量';

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportElementAsPng(
        cardRef.current,
        `${user.military?.serviceNo || user.displayName}-MilitaryID.png`
      );
      addToast('數位軍人證已匯出為高畫質 PNG', 'success');
    } catch (err) {
      addToast(err.message || '軍人證匯出失敗', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={cardRef}
        className="relative overflow-hidden rounded-2xl p-5 sm:p-6 border border-emerald-400/40 bg-gradient-to-br from-slate-950 via-[#0B1D1B] to-slate-900 max-w-xl w-full shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-emerald-400/20 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <EmpireEmblem empire={empireCode} type="emblem" className="w-10 h-10" />
            <div>
              <p className="text-[10px] font-mono tracking-[0.25em] text-emerald-300">
                ARMED FORCES IDENTIFICATION
              </p>
              <h3 className="text-base sm:text-lg font-black text-white">帝國現役軍人數位身分證</h3>
            </div>
          </div>
          <Shield className="w-6 h-6 text-emerald-400" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.displayName}
              crossOrigin="anonymous"
              className="w-24 h-28 rounded-xl object-cover border-2 border-emerald-400/40"
            />
          ) : (
            <div className="w-24 h-28 rounded-xl bg-slate-800 border border-emerald-400/40 flex items-center justify-center text-2xl font-black text-emerald-300">
              {user.displayName?.[0]}
            </div>
          )}

          <div className="flex-1 grid grid-cols-2 gap-3 text-xs w-full">
            <div>
              <p className="text-[10px] text-slate-400">軍人姓名</p>
              <p className="text-sm font-bold text-white">{user.displayName}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">兵籍編號</p>
              <p className="font-mono text-emerald-300 font-bold">
                {user.military?.serviceNo || '尚未配發'}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">隸屬軍種</p>
              <p className="text-slate-100 font-semibold">{branchLabel}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">現行軍階</p>
              <p className="text-amber-300 font-bold">{rank?.name || '未授階'}</p>
            </div>
          </div>

          {rank?.insigniaUrl && (
            <div className="flex flex-col items-center gap-1 shrink-0">
              <img
                src={rank.insigniaUrl}
                alt={rank.name}
                crossOrigin="anonymous"
                className="w-16 h-16 rounded-xl object-contain border border-amber-400/30 bg-black/40 p-1"
              />
              <span className="text-[10px] text-slate-400">軍階肩章</span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-emerald-400/20 flex items-center justify-between text-[10px] font-mono text-emerald-300/80">
          <span>MINISTRY OF DEFENSE ・ {empireCode}</span>
          <span>DEFCON READY</span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleExport}
        disabled={exporting}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition"
      >
        <Download className="w-4 h-4" />
        {exporting ? '匯出中...' : '匯出軍人身分證 PNG'}
      </button>
    </div>
  );
}
