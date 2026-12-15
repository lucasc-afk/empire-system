import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Download, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmpireEmblem from '../common/EmpireEmblem';
import { exportElementAsPng } from '../../utils/exportImage';
import { useEmpire } from '../../contexts/EmpireContext';

export default function DigitalIdCard({ user, showActions = true }) {
  const cardRef = useRef(null);
  const { config, addToast } = useEmpire();
  const [exporting, setExporting] = useState(false);

  if (!user) return null;

  const empireCode = user.empire === 'WE' ? 'WE' : 'CE';
  const emp = config?.empires?.[empireCode] || config?.empires?.CE;
  const verifyUrl = `${window.location.origin}${window.location.pathname}#/verify/${user.citizenId || user.uid}`;

  const issuedDate = user.issuedAt
    ? new Date(user.issuedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  const handleExport = async () => {
    setExporting(true);
    try {
      await exportElementAsPng(cardRef.current, `${user.citizenId || user.displayName}-ID.png`);
      addToast('數位身分證已匯出為高畫質 PNG', 'success');
    } catch (err) {
      addToast(err.message || '匯出失敗，請確認頭像圖片允許跨網域讀取', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={cardRef}
        className={`relative overflow-hidden rounded-2xl p-5 sm:p-6 border shadow-2xl max-w-xl w-full ${
          empireCode === 'WE'
            ? 'bg-gradient-to-br from-[#1A0B0E] via-[#2A0E17] to-[#0A0507] border-rose-500/45'
            : 'bg-gradient-to-br from-[#0A192F] via-[#0F274A] to-[#050C1A] border-amber-400/45'
        }`}
      >
        {/* Subtle decorative watermark */}
        <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none">
          <EmpireEmblem empire={empireCode} type="emblem" className="w-48 h-48" />
        </div>

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between border-b border-white/15 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <EmpireEmblem empire={empireCode} type="emblem" className="w-10 h-10" />
            <div>
              <p className="text-[10px] tracking-[0.25em] uppercase text-slate-300 font-mono">
                {emp?.nameEn} NATIONAL IDENTITY CARD
              </p>
              <h3
                className={`text-base sm:text-lg font-black ${
                  empireCode === 'WE' ? 'text-rose-200' : 'text-amber-300'
                }`}
              >
                {emp?.nameZh}公民數位身分證
              </h3>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
            <ShieldCheck className="w-3 h-3" /> {user.status === 'REVOKED' ? '已吊銷' : 'VALID'}
          </span>
        </div>

        {/* Body */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-center sm:items-stretch">
          <div className="shrink-0 flex flex-col items-center gap-2">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                crossOrigin="anonymous"
                className="w-28 h-32 rounded-xl object-cover border-2 border-white/25 bg-slate-900"
              />
            ) : (
              <div className="w-28 h-32 rounded-xl bg-slate-800 border-2 border-white/20 flex items-center justify-center text-3xl font-black text-amber-300">
                {user.displayName?.[0] || '民'}
              </div>
            )}
            <span className="text-[10px] font-mono text-slate-300 tracking-wider">
              {user.citizenId || 'PENDING-ID'}
            </span>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-2 text-xs w-full">
            <div>
              <p className="text-[10px] text-slate-400">姓名 NAME</p>
              <p className="text-sm font-bold text-white">{user.displayName}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">官職／爵位 TITLE</p>
              <p className="font-semibold text-amber-300">{user.officialTitle || '帝國公民'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">出生日期 BIRTH</p>
              <p className="font-mono text-slate-100">{user.birthDate || '未登錄'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">所屬城市 CITY</p>
              <p className="text-slate-100">{user.city || '中央直轄'}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">簽發日期 ISSUED</p>
              <p className="font-mono text-slate-100">{issuedDate}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-400">國籍 STATUS</p>
              <p className="text-slate-100">
                {user.dualCitizenship ? '雙重帝國國籍' : emp?.nameZh}
              </p>
            </div>
          </div>

          {/* QR Code */}
          <div className="shrink-0 flex flex-col items-center justify-center bg-white p-2 rounded-xl">
            <QRCodeSVG value={verifyUrl} size={78} level="M" />
            <span className="text-[8px] font-mono text-slate-900 mt-1 font-bold">SCAN TO VERIFY</span>
          </div>
        </div>

        {/* Anti-counterfeit barcode strip */}
        <div className="relative z-10 mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
          <div
            className="h-5 flex-1 rounded opacity-80"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, rgba(255,255,255,0.85) 0 2px, transparent 2px 5px, rgba(255,255,255,0.6) 5px 6px, transparent 6px 9px)',
            }}
          />
          <span className="text-[10px] font-mono text-slate-300">
            ID&lt;{empireCode}&lt;{user.citizenId || 'UNASSIGNED'}
          </span>
        </div>
      </div>

      {showActions && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {exporting ? '匯出中...' : '一鍵匯出高畫質 PNG'}
          </button>
          {user.citizenId && (
            <Link
              to={`/verify/${user.citizenId}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-medium text-slate-200 transition"
            >
              <ExternalLink className="w-4 h-4" />
              開啟防偽驗真頁面
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
