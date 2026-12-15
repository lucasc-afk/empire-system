import React from 'react';
import { Clock, LogOut, ShieldAlert, UserCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import EmpireEmblem from '../components/common/EmpireEmblem';

export default function PendingLobbyPage() {
  const { userProfile, logout } = useAuth();
  const { config } = useEmpire();

  const isRevoked = userProfile?.status === 'REVOKED';
  const empCode = userProfile?.empire || 'CE';
  const emp = config?.empires?.[empCode];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <GlassCard accent className="max-w-xl w-full space-y-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <EmpireEmblem empire={empCode} type="emblem" className="w-20 h-20" />
          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border ${
              isRevoked
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
            }`}
          >
            {isRevoked ? (
              <>
                <ShieldAlert className="w-4 h-4" /> 國籍與證件已吊銷 (REVOKED)
              </>
            ) : (
              <>
                <Clock className="w-4 h-4 animate-spin" /> 入籍申請待審核中 (PENDING)
              </>
            )}
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-black text-white">
            {isRevoked ? '帝國邊境管制通知' : `${emp?.nameZh} 入籍待審核大廳`}
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            {isRevoked
              ? '您的公民身分目前處於吊銷狀態，系統已暫停存取各部會政務與通訊頻道。如有疑問請聯繫最高管理員。'
              : '您的入籍檔案已完整傳送至最高管理員總控台。待管理員核發國民編號、護照號碼與啟動資金並按下「核准並發證」後，本畫面將自動為您解鎖！'}
          </p>
        </div>

        {userProfile && (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-left flex flex-col sm:flex-row gap-4 items-center">
            {userProfile.avatarUrl ? (
              <img
                src={userProfile.avatarUrl}
                alt={userProfile.displayName}
                className="w-20 h-20 rounded-xl object-cover border border-white/20"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-slate-800 flex items-center justify-center text-2xl font-bold text-amber-300">
                {userProfile.displayName?.[0]}
              </div>
            )}
            <div className="flex-1 grid grid-cols-2 gap-2 text-xs w-full">
              <div>
                <p className="text-slate-400">申請姓名</p>
                <p className="font-bold text-white">{userProfile.displayName}</p>
              </div>
              <div>
                <p className="text-slate-400">申請帝國</p>
                <p className="font-bold text-amber-300">{emp?.nameZh}</p>
              </div>
              <div>
                <p className="text-slate-400">出生日期</p>
                <p className="text-slate-200 font-mono">{userProfile.birthDate}</p>
              </div>
              <div>
                <p className="text-slate-400">所屬城市</p>
                <p className="text-slate-200">{userProfile.city}</p>
              </div>
              <div className="col-span-2">
                <p className="text-slate-400">自我介紹</p>
                <p className="text-slate-300">{userProfile.bio || '無'}</p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
            <UserCheck className="w-4 h-4" /> Firebase 即時監聽審核狀態中...
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-rose-600/30 text-sm text-slate-200 transition"
          >
            <LogOut className="w-4 h-4" /> 返回邊境大廳
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
