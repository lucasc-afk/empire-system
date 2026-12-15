import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, Landmark, MapPin, Send, ShoppingBag } from 'lucide-react';
import { limitToLast, onValue, push, query, ref, runTransaction, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import { sendNotification } from '../utils/helpers';

export default function FinancePage() {
  const { authUser, userProfile } = useAuth();
  const { config, usersList, usersMap, addToast } = useEmpire();

  const [tab, setTab] = useState('transfer'); // transfer | forex | shop
  const [transactions, setTransactions] = useState([]);
  const [shopItems, setShopItems] = useState([]);

  // Transfer form
  const [toUid, setToUid] = useState('');
  const [txCurrency, setTxCurrency] = useState('CED');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');

  // Forex form
  const [fxFrom, setFxFrom] = useState('CED');
  const [fxAmount, setFxAmount] = useState('');

  useEffect(() => {
    const unsubTx = onValue(query(ref(db, 'transactions'), limitToLast(60)), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setTransactions(Object.values(val).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const unsubShop = onValue(ref(db, 'shopItems'), (snap) => {
      const val = snap.exists() ? snap.val() : {};
      setShopItems(Object.values(val).filter((item) => item.active !== false));
    });
    return () => {
      unsubTx();
      unsubShop();
    };
  }, []);

  const recipients = usersList.filter((u) => u.status === 'ACTIVE' && u.uid !== authUser?.uid);
  useEffect(() => {
    if (!toUid && recipients.length > 0) setToUid(recipients[0].uid);
  }, [recipients, toUid]);

  const taxRate = Number(config?.exchangeRate?.taxRate ?? 0.05);

  const handleTransfer = async (e) => {
    e.preventDefault();
    const amt = Math.floor(Number(txAmount));
    if (!toUid || !amt || amt <= 0) {
      addToast('請輸入有效的收款人與金額', 'error');
      return;
    }
    const myBal = Number(userProfile?.balances?.[txCurrency] || 0);
    if (myBal < amt) {
      addToast(`${txCurrency} 餘額不足`, 'error');
      return;
    }

    const tax = Math.floor(amt * taxRate);
    const net = amt - tax;

    try {
      await runTransaction(ref(db, `users/${authUser.uid}/balances/${txCurrency}`), (c) => (Number(c) || 0) - amt);
      await runTransaction(ref(db, `users/${toUid}/balances/${txCurrency}`), (c) => (Number(c) || 0) + net);
      if (tax > 0) {
        await runTransaction(ref(db, `config/treasury/${txCurrency}`), (c) => (Number(c) || 0) + tax);
      }

      const txRef = push(ref(db, 'transactions'));
      await set(txRef, {
        id: txRef.key,
        type: 'TRANSFER',
        fromUid: authUser.uid,
        fromName: userProfile?.displayName,
        toUid,
        toName: usersMap[toUid]?.displayName || '公民',
        amount: amt,
        netAmount: net,
        tax,
        currency: txCurrency,
        note: txNote.trim() || '公民轉帳',
        createdAt: Date.now(),
      });

      await sendNotification(toUid, {
        type: 'TRANSFER',
        title: `收到 ${net} ${txCurrency} 轉帳入帳`,
        message: `${userProfile?.displayName} 轉入 ${amt} ${txCurrency}（扣稅 ${tax}，實收 ${net}）`,
        link: '/finance',
      });

      setTxAmount('');
      setTxNote('');
      addToast(`轉帳成功！實付 ${amt} ${txCurrency}（含國庫稅金 ${tax}）`, 'success');
    } catch (err) {
      addToast(err.message || '轉帳失敗', 'error');
    }
  };

  const handleForex = async (e) => {
    e.preventDefault();
    const amt = Math.floor(Number(fxAmount));
    if (!amt || amt <= 0) return;

    const myBal = Number(userProfile?.balances?.[fxFrom] || 0);
    if (myBal < amt) {
      addToast(`${fxFrom} 餘額不足`, 'error');
      return;
    }

    const fxTo = fxFrom === 'CED' ? 'WED' : 'CED';
    const rate =
      fxFrom === 'CED'
        ? Number(config?.exchangeRate?.CED_TO_WED || 1)
        : Number(config?.exchangeRate?.WED_TO_CED || 1);
    const received = Math.floor(amt * rate);

    await runTransaction(ref(db, `users/${authUser.uid}/balances/${fxFrom}`), (c) => (Number(c) || 0) - amt);
    await runTransaction(ref(db, `users/${authUser.uid}/balances/${fxTo}`), (c) => (Number(c) || 0) + received);

    const txRef = push(ref(db, 'transactions'));
    await set(txRef, {
      id: txRef.key,
      type: 'FOREX',
      fromUid: authUser.uid,
      fromName: userProfile?.displayName,
      toUid: authUser.uid,
      toName: userProfile?.displayName,
      amount: amt,
      currency: `${fxFrom}→${fxTo}`,
      tax: 0,
      note: `中央銀行換匯：${amt} ${fxFrom} → ${received} ${fxTo} (匯率 ${rate})`,
      createdAt: Date.now(),
    });

    setFxAmount('');
    addToast(`換匯完成！獲得 ${received} ${fxTo}`, 'success');
  };

  const handleBuyItem = async (item) => {
    const owned = userProfile?.ownedItems || [];
    if (item.category !== 'LAND_DEED' && owned.includes(item.id)) {
      addToast('您已擁有此特權商品', 'info');
      return;
    }
    if (item.category === 'LAND_DEED' && item.ownerUid) {
      addToast(`此土地已被 ${item.ownerName} 購得`, 'error');
      return;
    }

    const price = Number(item.price || 0);
    const cur = item.currency === 'WED' ? 'WED' : 'CED';
    const myBal = Number(userProfile?.balances?.[cur] || 0);
    if (myBal < price) {
      addToast(`${cur} 餘額不足，需要 ${price} ${cur}`, 'error');
      return;
    }

    await runTransaction(ref(db, `users/${authUser.uid}/balances/${cur}`), (c) => (Number(c) || 0) - price);
    await runTransaction(ref(db, `config/treasury/${cur}`), (c) => (Number(c) || 0) + price);

    const userUpdates = {
      ownedItems: Array.from(new Set([...owned, item.id])),
    };
    if (item.category === 'PASSPORT_THEME' && item.themeKey) {
      userUpdates.activePassportTheme = item.themeKey;
    }
    if (item.category === 'CHAT_GLOW' && item.glowKey) {
      userUpdates.activeChatGlow = item.glowKey;
    }
    if (item.category === 'CUSTOM_TITLE' && item.titleValue) {
      userUpdates.customTitle = item.titleValue;
    }
    await update(ref(db, `users/${authUser.uid}`), userUpdates);

    if (item.category === 'LAND_DEED') {
      await update(ref(db, `shopItems/${item.id}`), {
        ownerUid: authUser.uid,
        ownerName: userProfile?.displayName,
        soldAt: Date.now(),
      });
      // Sync ownership to matching map marker
      const markerId = `marker_${item.id}`;
      await update(ref(db, `mapMarkers/${markerId}`), {
        ownerUid: authUser.uid,
        ownerName: userProfile?.displayName,
      });
    }

    const txRef = push(ref(db, 'transactions'));
    await set(txRef, {
      id: txRef.key,
      type: 'SHOP',
      fromUid: authUser.uid,
      fromName: userProfile?.displayName,
      toUid: 'TREASURY',
      toName: '帝國國庫商城',
      amount: price,
      currency: cur,
      tax: 0,
      note: `購買商城項目：${item.name}`,
      createdAt: Date.now(),
    });

    addToast(`購買成功！已啟用「${item.name}」`, 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">財政與中央銀行</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            雙國貨幣帳本・公民自動扣稅轉帳・中央銀行外匯・帝國特權與土地商城
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'transfer', label: '轉帳與帳本', icon: Send },
            { id: 'forex', label: '中央銀行換匯', icon: ArrowLeftRight },
            { id: 'shop', label: '特權與土地商城', icon: ShoppingBag },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === t.id ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Balances Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <p className="text-xs text-slate-400">個人張幣 (CED)</p>
          <p className="text-2xl font-black text-amber-300 font-mono mt-1">
            {(userProfile?.balances?.CED ?? 0).toLocaleString()}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-slate-400">個人吳幣 (WED)</p>
          <p className="text-2xl font-black text-rose-300 font-mono mt-1">
            {(userProfile?.balances?.WED ?? 0).toLocaleString()}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-slate-400">大張國庫 (CED)</p>
          <p className="text-xl font-bold text-white font-mono mt-1">
            {(config?.treasury?.CED ?? 0).toLocaleString()}
          </p>
        </GlassCard>
        <GlassCard className="p-4">
          <p className="text-xs text-slate-400">大吳國庫 (WED)</p>
          <p className="text-xl font-bold text-white font-mono mt-1">
            {(config?.treasury?.WED ?? 0).toLocaleString()}
          </p>
        </GlassCard>
      </div>

      {tab === 'transfer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-5">
            <h2 className="text-lg font-bold text-white mb-3">公民轉帳（稅率 {(taxRate * 100).toFixed(1)}%）</h2>
            <form onSubmit={handleTransfer} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">收款公民</label>
                <select
                  value={toUid}
                  onChange={(e) => setToUid(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                >
                  {recipients.map((u) => (
                    <option key={u.uid} value={u.uid}>
                      {u.displayName} ({u.citizenId} - {u.empire})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">幣別</label>
                  <select
                    value={txCurrency}
                    onChange={(e) => setTxCurrency(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    <option value="CED">張幣 (CED)</option>
                    <option value="WED">吳幣 (WED)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">金額</label>
                  <input
                    type="number"
                    min="1"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">備註</label>
                <input
                  type="text"
                  value={txNote}
                  onChange={(e) => setTxNote(e.target.value)}
                  placeholder="款項用途..."
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
              >
                確認轉帳並繳納國庫稅金
              </button>
            </form>
          </GlassCard>

          <GlassCard className="lg:col-span-7">
            <h2 className="text-lg font-bold text-white mb-3">近期國家與個人收支明細</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-white">
                      {tx.fromName} → {tx.toName}
                    </p>
                    <p className="text-slate-400 mt-0.5">{tx.note}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-bold text-amber-300">
                      {tx.amount} {tx.currency}
                    </p>
                    {tx.tax > 0 && <p className="text-[10px] text-slate-400">稅金 {tx.tax}</p>}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {tab === 'forex' && (
        <GlassCard className="max-w-xl">
          <div className="flex items-center gap-2 mb-4">
            <Landmark className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">中央銀行外匯即時櫃檯</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-4 text-xs bg-white/5 rounded-xl p-3 border border-white/10">
            <div>1 CED ＝ {config?.exchangeRate?.CED_TO_WED ?? 1} WED</div>
            <div>1 WED ＝ {config?.exchangeRate?.WED_TO_CED ?? 1} CED</div>
          </div>
          <form onSubmit={handleForex} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">兌換方向</label>
                <select
                  value={fxFrom}
                  onChange={(e) => setFxFrom(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                >
                  <option value="CED">張幣 (CED) → 吳幣 (WED)</option>
                  <option value="WED">吳幣 (WED) → 張幣 (CED)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">兌換數量</label>
                <input
                  type="number"
                  min="1"
                  value={fxAmount}
                  onChange={(e) => setFxAmount(e.target.value)}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
            >
              立即執行外匯兌換
            </button>
          </form>
        </GlassCard>
      )}

      {tab === 'shop' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {shopItems.map((item) => {
            const owned = (userProfile?.ownedItems || []).includes(item.id);
            const isLand = item.category === 'LAND_DEED';
            const soldOut = isLand && Boolean(item.ownerUid);
            return (
              <GlassCard key={item.id} className="flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                      {item.category === 'PASSPORT_THEME'
                        ? '護照封面'
                        : item.category === 'CHAT_GLOW'
                        ? '聊天室特效'
                        : item.category === 'CUSTOM_TITLE'
                        ? '自訂稱號'
                        : '虛擬土地權狀'}
                    </span>
                    <span className="font-mono font-black text-white">
                      {item.price} {item.currency}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-2">{item.name}</h3>
                  <p className="text-xs text-slate-300 mt-1">{item.description}</p>
                  {isLand && item.mapCoord && (
                    <p className="inline-flex items-center gap-1 text-[11px] text-sky-300 mt-2">
                      <MapPin className="w-3.5 h-3.5" />
                      座標 ({item.mapCoord.x}%, {item.mapCoord.y}%) ・ {item.mapCoord.province}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={soldOut || (!isLand && owned)}
                  onClick={() => handleBuyItem(item)}
                  className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                    soldOut
                      ? 'bg-slate-800 text-slate-400'
                      : !isLand && owned
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {soldOut
                    ? `已售出（地主：${item.ownerName}）`
                    : !isLand && owned
                    ? '已擁有並啟用'
                    : '立即購買'}
                </button>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
