import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ref, update } from 'firebase/database';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpire } from '../../contexts/EmpireContext';
import { formatTimeAgo } from '../../utils/era';

export default function NotificationBell() {
  const { authUser } = useAuth();
  const { notifications, unreadNotifications } = useEmpire();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const markOneRead = async (n) => {
    if (!authUser) return;
    if (!n.read) {
      await update(ref(db, `notifications/${authUser.uid}/${n.id}`), { read: true });
    }
    setOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

  const markAllRead = async () => {
    if (!authUser || notifications.length === 0) return;
    const updates = {};
    notifications.forEach((n) => {
      if (!n.read) {
        updates[`notifications/${authUser.uid}/${n.id}/read`] = true;
      }
    });
    if (Object.keys(updates).length > 0) {
      await update(ref(db), updates);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-slate-200"
        title="即時通知中心"
      >
        <Bell className="w-4 h-4" />
        {unreadNotifications > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
            {unreadNotifications > 99 ? '99+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 z-50 glass-panel-accent rounded-2xl p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/10">
              <span className="text-sm font-bold text-white">帝國政務即時通知</span>
              {unreadNotifications > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-amber-200"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  全部標為已讀
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">目前沒有任何新通知</p>
              ) : (
                notifications.slice(0, 25).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => markOneRead(n)}
                    className={`w-full text-left rounded-xl p-2.5 border transition ${
                      n.read
                        ? 'bg-white/[0.02] border-white/5 text-slate-400'
                        : 'bg-amber-500/10 border-amber-400/30 text-slate-100 hover:bg-amber-500/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-300">{n.title}</span>
                      <span className="text-[10px] text-slate-500">{formatTimeAgo(n.createdAt)}</span>
                    </div>
                    <p className="text-xs mt-1 leading-relaxed">{n.message}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
