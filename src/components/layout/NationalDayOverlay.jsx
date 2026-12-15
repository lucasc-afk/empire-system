import React, { useEffect, useRef, useState } from 'react';
import { Gift, Sparkles } from 'lucide-react';
import { push, ref, runTransaction, set } from 'firebase/database';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { useEmpire } from '../../contexts/EmpireContext';

export default function NationalDayOverlay() {
  const { authUser, userProfile } = useAuth();
  const { config, addToast } = useEmpire();
  const canvasRef = useRef(null);
  const [claiming, setClaiming] = useState(false);

  const isNationalDay = Boolean(config?.nationalDay?.active);
  const envelope = config?.nationalDayEnvelope;
  const alreadyClaimed = Boolean(authUser && envelope?.claimedBy?.[authUser.uid]);

  useEffect(() => {
    if (!isNationalDay) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const colors = ['#D4AF37', '#FDE68A', '#E11D48', '#38BDF8', '#FB7185', '#34D399'];

    const spawnBurst = () => {
      const cx = Math.random() * canvas.width;
      const cy = Math.random() * (canvas.height * 0.55) + 40;
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 34; i += 1) {
        const angle = (Math.PI * 2 * i) / 34;
        const speed = 1.5 + Math.random() * 3.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
        });
      }
    };

    spawnBurst();
    const burstInterval = setInterval(spawnBurst, 1500);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      clearInterval(burstInterval);
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isNationalDay]);

  const handleClaimEnvelope = async () => {
    if (!authUser || !userProfile || userProfile.status !== 'ACTIVE') return;
    if (alreadyClaimed || claiming) return;
    setClaiming(true);
    try {
      const emp = userProfile.empire === 'WE' ? 'WE' : 'CE';
      const currency = emp === 'WE' ? 'WED' : 'CED';
      const amount = emp === 'WE' ? Number(envelope?.amountWED || 888) : Number(envelope?.amountCED || 888);

      // Mark claimed atomically
      const claimRef = ref(db, `config/nationalDayEnvelope/claimedBy/${authUser.uid}`);
      const txResult = await runTransaction(claimRef, (cur) => {
        if (cur) return; // abort if already claimed
        return Date.now();
      });

      if (!txResult.committed) {
        addToast('您已經領取過本次國慶紅包囉！', 'error');
        return;
      }

      await runTransaction(ref(db, `users/${authUser.uid}/balances/${currency}`), (cur) => (Number(cur) || 0) + amount);
      const txRef = push(ref(db, 'transactions'));
      await set(txRef, {
        id: txRef.key,
        type: 'NATIONAL_ENVELOPE',
        fromUid: 'TREASURY',
        fromName: '帝國國庫',
        toUid: authUser.uid,
        toName: userProfile.displayName,
        amount,
        currency,
        tax: 0,
        note: `國慶國家紅包禮金 (${config?.nationalDay?.title || '國慶盛典'})`,
        createdAt: Date.now(),
      });

      addToast(`喜慶國慶！已領取國家紅包 ${amount} ${currency}`, 'success');
    } catch (err) {
      addToast(err.message || '領取紅包失敗', 'error');
    } finally {
      setClaiming(false);
    }
  };

  if (!isNationalDay && !envelope?.active) return null;

  return (
    <>
      {isNationalDay && (
        <canvas
          ref={canvasRef}
          className="fixed inset-0 z-[45] pointer-events-none"
        />
      )}

      {envelope?.active && authUser && userProfile?.status === 'ACTIVE' && !alreadyClaimed && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60]">
          <button
            type="button"
            onClick={handleClaimEnvelope}
            disabled={claiming}
            className="flex items-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-rose-600 via-amber-500 to-rose-600 text-white font-bold shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:scale-105 transition border border-amber-200/50"
          >
            <Gift className="w-5 h-5 animate-bounce" />
            <span>
              {claiming
                ? '領取中...'
                : `領取國慶國家紅包 (${
                    userProfile.empire === 'WE'
                      ? `${envelope.amountWED || 888} WED`
                      : `${envelope.amountCED || 888} CED`
                  })`}
            </span>
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
}
