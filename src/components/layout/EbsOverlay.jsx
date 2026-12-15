import React, { useEffect, useState } from 'react';
import { AlertTriangle, Radio } from 'lucide-react';
import { useEmpire } from '../../contexts/EmpireContext';
import { playEbsSiren, stopEbsSiren } from '../../utils/sound';

export default function EbsOverlay() {
  const { config } = useEmpire();
  const ebs = config?.ebs;
  const [ackId, setAckId] = useState(() => localStorage.getItem('empire_ebs_ack_id') || '');

  const shouldShow = Boolean(ebs?.active && ebs?.id && ebs.id !== ackId);

  useEffect(() => {
    if (shouldShow) {
      playEbsSiren();
    } else {
      stopEbsSiren();
    }
    return () => stopEbsSiren();
  }, [shouldShow]);

  if (!shouldShow) return null;

  const handleAcknowledge = () => {
    stopEbsSiren();
    localStorage.setItem('empire_ebs_ack_id', ebs.id);
    setAckId(ebs.id);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border-2 border-rose-500 bg-gradient-to-b from-rose-950/95 via-slate-950 to-black p-6 sm:p-8 shadow-[0_0_80px_rgba(225,29,72,0.75)] animate-pulse">
        <div className="flex items-center justify-center gap-3 text-rose-400 mb-4">
          <Radio className="w-8 h-8 animate-ping" />
          <span className="text-xs font-mono tracking-[0.35em] uppercase font-bold">
            EMERGENCY BROADCAST SYSTEM
          </span>
        </div>

        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-600/20 border border-rose-500 flex items-center justify-center">
            <AlertTriangle className="w-9 h-9 text-rose-400" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            {ebs.title || '帝國最高緊急廣播'}
          </h2>

          <div className="w-full rounded-xl bg-black/60 border border-rose-500/40 p-4 text-rose-100 text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
            {ebs.message}
          </div>

          <p className="text-xs text-rose-300/80 font-mono">
            發布時間：{ebs.issuedAt ? new Date(ebs.issuedAt).toLocaleString('zh-TW') : '即時'}
          </p>

          <button
            type="button"
            onClick={handleAcknowledge}
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold tracking-wider shadow-lg shadow-rose-900/50 transition"
          >
            已收到指令
          </button>
        </div>
      </div>
    </div>
  );
}
