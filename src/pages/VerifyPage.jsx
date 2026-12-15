import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Search, ShieldAlert, XCircle } from 'lucide-react';
import { get, ref } from 'firebase/database';
import { db } from '../config/firebase';
import GlassCard from '../components/common/GlassCard';
import EmpireEmblem from '../components/common/EmpireEmblem';

export default function VerifyPage() {
  const { citizenId } = useParams();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lookupId, setLookupId] = useState(citizenId || '');

  useEffect(() => {
    let active = true;
    const fetchVerify = async () => {
      setLoading(true);
      try {
        const snap = await get(ref(db, `publicVerify/${citizenId}`));
        if (active) {
          setRecord(snap.exists() ? snap.val() : null);
        }
      } catch {
        if (active) setRecord(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (citizenId) fetchVerify();
    return () => {
      active = false;
    };
  }, [citizenId]);

  const isValid = record?.status === 'VALID';

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <GlassCard accent className="max-w-lg w-full space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <p className="text-[11px] font-mono text-amber-300">PUBLIC ANTI-COUNTERFEIT VERIFICATION</p>
            <h1 className="text-xl font-black text-white">雙帝國證件防偽公開驗真</h1>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white bg-white/5 px-3 py-1.5 rounded-xl"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回首頁
          </Link>
        </div>

        {/* Manual search */}
        <div className="flex gap-2">
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="輸入國民編號 (例如 CE-2026-0001)"
            className="flex-1 rounded-xl bg-slate-900/80 border border-white/15 px-3 py-2 text-sm text-white focus:outline-none"
          />
          <Link
            to={`/verify/${lookupId.trim()}`}
            className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
          >
            <Search className="w-4 h-4" /> 查詢
          </Link>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-slate-400">正在向帝國戶政總庫核驗中...</div>
        ) : !record ? (
          <div className="rounded-2xl bg-rose-950/30 border border-rose-500/40 p-6 text-center space-y-2">
            <XCircle className="w-12 h-12 text-rose-400 mx-auto" />
            <h2 className="text-lg font-bold text-rose-200">查無此國民編號紀錄</h2>
            <p className="text-xs text-slate-300">編號「{citizenId}」未登錄於雙帝國戶政公開驗真系統。</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 border flex items-center gap-3 ${
                isValid
                  ? 'bg-emerald-950/30 border-emerald-500/45 text-emerald-200'
                  : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
              }`}
            >
              {isValid ? (
                <CheckCircle2 className="w-9 h-9 text-emerald-400 shrink-0" />
              ) : (
                <ShieldAlert className="w-9 h-9 text-rose-400 shrink-0" />
              )}
              <div>
                <p className="text-xs font-mono uppercase">VERIFICATION STATUS</p>
                <h2 className="text-lg font-black">
                  {isValid ? 'VALID — 證件有效・真實合法公民' : 'REVOKED — 此證件已吊銷或停權'}
                </h2>
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-center gap-4">
              {record.avatarUrl ? (
                <img
                  src={record.avatarUrl}
                  alt={record.displayName}
                  className="w-20 h-24 rounded-xl object-cover border border-white/20"
                />
              ) : (
                <EmpireEmblem
                  empire={record.empire === 'WE' ? 'WE' : 'CE'}
                  type="emblem"
                  className="w-16 h-16"
                />
              )}
              <div className="space-y-1 text-xs flex-1">
                <p className="text-base font-bold text-white">{record.displayName}</p>
                <p className="font-mono text-amber-300">國民編號：{record.citizenId}</p>
                <p className="text-slate-300">
                  所屬帝國：
                  {record.dualCitizenship
                    ? '雙帝國雙重國籍'
                    : record.empire === 'WE'
                    ? '大吳帝國 (WE)'
                    : '大張帝國 (CE)'}
                </p>
                <p className="text-slate-300">官職／爵位：{record.officialTitle || '帝國公民'}</p>
                <p className="text-slate-400">城市：{record.city}</p>
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
