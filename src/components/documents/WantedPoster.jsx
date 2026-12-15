import React, { useRef, useState } from 'react';
import { Download, Skull } from 'lucide-react';
import { exportElementAsPng } from '../../utils/exportImage';
import { useEmpire } from '../../contexts/EmpireContext';
import EmpireEmblem from '../common/EmpireEmblem';

export default function WantedPoster({ user, reason, reward = 5000 }) {
  const posterRef = useRef(null);
  const { addToast } = useEmpire();
  const [exporting, setExporting] = useState(false);

  if (!user) return null;

  const empireCode = user.empire === 'WE' ? 'WE' : 'CE';
  const currency = empireCode === 'WE' ? 'WED' : 'CED';

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportElementAsPng(
        posterRef.current,
        `WANTED-${user.citizenId || user.displayName}.png`
      );
      addToast('帝國通緝海報已匯出 PNG', 'success');
    } catch (err) {
      addToast(err.message || '通緝海報匯出失敗', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={posterRef}
        className="max-w-sm w-full mx-auto rounded-2xl border-4 border-rose-700 bg-gradient-to-b from-[#1F120E] via-[#140B09] to-black p-6 text-center shadow-2xl relative overflow-hidden"
      >
        <div className="flex items-center justify-center gap-2 text-rose-500 mb-2">
          <Skull className="w-6 h-6" />
          <span className="text-xs font-mono tracking-[0.35em] font-bold">IMPERIAL COURT WARRANT</span>
        </div>

        <h2 className="text-4xl font-black tracking-[0.25em] text-rose-500 border-y-2 border-rose-700/70 py-2 my-2">
          WANTED
        </h2>
        <p className="text-xs tracking-[0.3em] text-amber-200 font-bold mb-4">帝國最高通緝令</p>

        <div className="relative mx-auto w-36 h-40 rounded-xl overflow-hidden border-2 border-amber-300/60 bg-slate-900 mb-4">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.displayName}
              crossOrigin="anonymous"
              className="w-full h-full object-cover grayscale contrast-125"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-4xl font-black text-rose-400">
              {user.displayName?.[0]}
            </div>
          )}
          <div className="absolute bottom-0 inset-x-0 bg-rose-700/90 text-white text-[10px] font-mono py-0.5">
            {user.citizenId || 'NO-ID'}
          </div>
        </div>

        <h3 className="text-xl font-black text-white">{user.displayName}</h3>
        <p className="text-xs text-slate-300 mt-1">所屬城市：{user.city || '未知'}</p>

        <div className="mt-4 rounded-xl bg-rose-950/50 border border-rose-500/40 p-3 text-left">
          <p className="text-[10px] font-bold text-rose-300">通緝罪名與事由：</p>
          <p className="text-xs text-rose-100 mt-1 leading-relaxed">
            {reason || user.wanted?.reason || '違反帝國憲法與最高樞密院法令'}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-rose-800/50 flex items-center justify-between">
          <EmpireEmblem empire={empireCode} type="emblem" className="w-9 h-9" />
          <div className="text-right">
            <p className="text-[10px] text-amber-300">懸賞金額 BOUNTY</p>
            <p className="text-lg font-black text-amber-400 font-mono">
              {Number(reward || user.wanted?.reward || 5000).toLocaleString()} {currency}
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleExport}
          disabled={exporting}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition"
        >
          <Download className="w-4 h-4" />
          {exporting ? '匯出中...' : '一鍵下載通緝海報 PNG'}
        </button>
      </div>
    </div>
  );
}
