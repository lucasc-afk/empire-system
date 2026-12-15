import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Database,
  Download,
  EyeOff,
  Flag,
  Landmark,
  MapPin,
  Radio,
  ScrollText,
  Shield,
  Trash2,
  Upload,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { get, onValue, push, ref, remove, runTransaction, set, update } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import ImageUploader from '../components/common/ImageUploader';
import {
  generateCitizenId,
  generatePassportNumber,
  generateServiceNumber,
  logChronicle,
  sendNotification,
} from '../utils/helpers';
import { DEFAULT_WORLD_MAP_SVG } from '../config/defaults';

const ADMIN_TABS = [
  { id: 'approvals', label: '入籍與簽證審核', icon: UserCheck },
  { id: 'citizens', label: '成員・撥款・授階・通緝', icon: Users },
  { id: 'memorials', label: '奏摺御批', icon: ScrollText },
  { id: 'empires', label: '國旗國歌・建國・隔離', icon: Flag },
  { id: 'ranks', label: '自創軍階・勳章・憲法', icon: Shield },
  { id: 'economy', label: '匯率・國庫・商城管理', icon: Landmark },
  { id: 'map', label: '領土地圖標記編輯器', icon: MapPin },
  { id: 'ebs', label: '緊急廣播與密報室', icon: Radio },
  { id: 'backup', label: '國家資料庫備份還原', icon: Database },
];

export default function AdminConsolePage() {
  const { userProfile, isSuperAdmin } = useAuth();
  const { config, usersList, usersMap, addToast } = useEmpire();
  const [tab, setTab] = useState('approvals');

  // Shared RTDB collections
  const [visas, setVisas] = useState([]);
  const [memorials, setMemorials] = useState([]);
  const [shopItems, setShopItems] = useState([]);
  const [mapMarkers, setMapMarkers] = useState([]);
  const [intelReports, setIntelReports] = useState([]);
  const [laws, setLaws] = useState([]);

  // 1. Approval form drafts keyed by uid
  const [approvalDrafts, setApprovalDrafts] = useState({});

  // 2. Citizen management
  const [editUid, setEditUid] = useState('');
  const [grantAmount, setGrantAmount] = useState(1000);
  const [grantCurrency, setGrantCurrency] = useState('CED');
  const [grantNote, setGrantNote] = useState('內閣政務薪俸撥款');
  const [honorDelta, setHonorDelta] = useState(20);
  const [honorReason, setHonorReason] = useState('政務表現優異');
  const [wantedReason, setWantedReason] = useState('');
  const [wantedReward, setWantedReward] = useState(5000);

  // 3. Memorial reply drafts
  const [replyDrafts, setReplyDrafts] = useState({});

  // 4. Empire Config Form
  const [ceForm, setCeForm] = useState(config.empires.CE);
  const [weForm, setWeForm] = useState(config.empires.WE);
  const [isoForm, setIsoForm] = useState(config.isolation);
  const [envForm, setEnvForm] = useState({
    amountCED: config.nationalDayEnvelope?.amountCED ?? 888,
    amountWED: config.nationalDayEnvelope?.amountWED ?? 888,
  });

  // 5. Rank editor & Law editor
  const [rankName, setRankName] = useState('');
  const [rankOrder, setRankOrder] = useState(6);
  const [rankInsignia, setRankInsignia] = useState('');
  const [lawEmpire, setLawEmpire] = useState('BOTH');
  const [lawChapter, setLawChapter] = useState('');
  const [lawTitle, setLawTitle] = useState('');
  const [lawContent, setLawContent] = useState('');

  // 6. Economy & Shop
  const [fxForm, setFxForm] = useState(config.exchangeRate);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'CUSTOM_TITLE',
    price: 500,
    currency: 'CED',
    description: '',
    titleValue: '',
    themeKey: 'black-gold',
    glowKey: 'glow-name-gold',
    mapX: 50,
    mapY: 50,
    province: '中央直轄省',
  });

  // 7. Map Marker editor
  const [markerDraft, setMarkerDraft] = useState({
    name: '',
    type: 'PROVINCE',
    empire: 'CE',
    governor: '',
    description: '',
    x: 35,
    y: 45,
    price: 2000,
    currency: 'CED',
  });

  // 8. EBS
  const [ebsTitle, setEbsTitle] = useState('帝國最高緊急警報');
  const [ebsMsg, setEbsMsg] = useState('');

  useEffect(() => {
    setCeForm(config.empires.CE);
    setWeForm(config.empires.WE);
    setIsoForm(config.isolation);
    setFxForm(config.exchangeRate);
    setEnvForm({
      amountCED: config.nationalDayEnvelope?.amountCED ?? 888,
      amountWED: config.nationalDayEnvelope?.amountWED ?? 888,
    });
  }, [config]);

  useEffect(() => {
    const u1 = onValue(ref(db, 'visas'), (s) =>
      setVisas(s.exists() ? Object.values(s.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) : [])
    );
    const u2 = onValue(ref(db, 'memorials'), (s) =>
      setMemorials(s.exists() ? Object.values(s.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) : [])
    );
    const u3 = onValue(ref(db, 'shopItems'), (s) =>
      setShopItems(s.exists() ? Object.values(s.val()) : [])
    );
    const u4 = onValue(ref(db, 'mapMarkers'), (s) =>
      setMapMarkers(s.exists() ? Object.values(s.val()) : [])
    );
    const u5 = onValue(ref(db, 'intelReports'), (s) =>
      setIntelReports(s.exists() ? Object.values(s.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)) : [])
    );
    const u6 = onValue(ref(db, 'laws'), (s) =>
      setLaws(s.exists() ? Object.values(s.val()) : [])
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
    };
  }, []);

  if (!isSuperAdmin) {
    return (
      <GlassCard className="text-center py-16">
        <Crown className="w-12 h-12 text-rose-400 mx-auto mb-3" />
        <h2 className="text-xl font-black text-white">無權限存取</h2>
        <p className="text-xs text-slate-400 mt-1">僅限 UID 為最高管理員之帳號進入總控台。</p>
      </GlassCard>
    );
  }

  const pendingUsers = usersList.filter((u) => u.status === 'PENDING');
  const activeUsers = usersList.filter((u) => u.status === 'ACTIVE');
  const pendingVisas = visas.filter((v) => v.status === 'PENDING');
  const ranksList = Object.values(config?.ranks || {}).sort((a, b) => (a.order || 0) - (b.order || 0));
  const medalsList = Object.values(config?.medals || {});

  const getDraft = (u) => {
    if (approvalDrafts[u.uid]) return approvalDrafts[u.uid];
    return {
      citizenId: generateCitizenId(u.empire, usersMap),
      passportNo: generatePassportNumber(u.empire, usersMap),
      officialTitle: '帝國正式公民',
      role: 'CITIZEN',
      rankId: ranksList[0]?.id || '',
      branch: 'NONE',
      startingFunds: 1000,
    };
  };

  const setDraftField = (u, field, value) => {
    const cur = getDraft(u);
    setApprovalDrafts((prev) => ({
      ...prev,
      [u.uid]: { ...cur, [field]: value },
    }));
  };

  const handleApproveCitizen = async (u) => {
    const draft = getDraft(u);
    const now = Date.now();
    const curKey = u.empire === 'WE' ? 'WED' : 'CED';
    const funds = Number(draft.startingFunds || 0);

    const updates = {
      status: 'ACTIVE',
      role: draft.role,
      citizenId: draft.citizenId.trim(),
      passportNo: draft.passportNo.trim(),
      officialTitle: draft.officialTitle.trim() || '帝國公民',
      issuedAt: now,
      [`balances/${curKey}`]: funds,
      'military/branch': draft.branch,
      'military/rankId': draft.rankId,
      'military/serviceNo':
        draft.branch !== 'NONE' ? generateServiceNumber(u.empire, usersMap) : '',
    };

    await update(ref(db, `users/${u.uid}`), updates);
    await set(ref(db, `publicVerify/${draft.citizenId.trim()}`), {
      citizenId: draft.citizenId.trim(),
      uid: u.uid,
      displayName: u.displayName,
      empire: u.empire,
      dualCitizenship: Boolean(u.dualCitizenship),
      officialTitle: updates.officialTitle,
      status: 'VALID',
      avatarUrl: u.avatarUrl || '',
      city: u.city || '',
      issuedAt: now,
    });

    await sendNotification(u.uid, {
      type: 'CITIZEN_APPROVED',
      title: '入籍核准與發證通知',
      message: `歡迎正式加入帝國！您的國民編號為 ${draft.citizenId}，啟動資金 ${funds} ${curKey} 已入帳。`,
      link: '/civil-registry',
    });

    await logChronicle({
      empire: u.empire,
      category: 'CITIZENSHIP',
      title: `新公民入籍發證：${u.displayName} (${draft.citizenId})`,
      description: `經最高管理員核准入籍並獲授職銜「${updates.officialTitle}」。`,
    });

    addToast(`已核准 ${u.displayName} 入籍並發放全套證件！`, 'success');
  };

  const handleRejectOrRevoke = async (u, nextStatus = 'REVOKED') => {
    await update(ref(db, `users/${u.uid}`), { status: nextStatus });
    if (u.citizenId) {
      await update(ref(db, `publicVerify/${u.citizenId}`), { status: 'REVOKED' });
    }
    addToast(`已將 ${u.displayName} 狀態設為 ${nextStatus}`, 'info');
  };

  const handleVisaDecision = async (v, approved) => {
    await update(ref(db, `visas/${v.id}`), {
      status: approved ? 'APPROVED' : 'REJECTED',
      reviewedAt: Date.now(),
    });

    if (approved) {
      const targetUser = usersMap[v.uid];
      if (v.type === 'VISA') {
        const stamps = targetUser?.visasStamped || [];
        const newStamp = {
          targetEmpire: v.targetEmpire,
          purpose: v.purpose,
          approvedDate: new Date().toISOString().slice(0, 10),
          officerName: userProfile?.displayName || '至高統治者',
        };
        await update(ref(db, `users/${v.uid}`), {
          visasStamped: [...stamps, newStamp],
        });
      } else if (v.type === 'NATURALIZATION') {
        await update(ref(db, `users/${v.uid}`), { empire: v.targetEmpire });
        if (targetUser?.citizenId) {
          await update(ref(db, `publicVerify/${targetUser.citizenId}`), { empire: v.targetEmpire });
        }
      } else if (v.type === 'DUAL_CITIZENSHIP') {
        await update(ref(db, `users/${v.uid}`), { dualCitizenship: true });
        if (targetUser?.citizenId) {
          await update(ref(db, `publicVerify/${targetUser.citizenId}`), { dualCitizenship: true });
        }
      }
    }

    await sendNotification(v.uid, {
      type: 'VISA',
      title: `簽證／移民申請${approved ? '已核准' : '已駁回'}`,
      message: `您申請的 ${v.targetEmpire} ${v.type} 已由最高管理員處理。`,
      link: '/civil-registry',
    });
    addToast(`已${approved ? '核准' : '駁回'} ${v.applicantName} 的申請`, 'success');
  };

  const selectedCitizen = usersMap[editUid] || activeUsers[0];

  const handleGrantFunds = async () => {
    if (!selectedCitizen) return;
    const amt = Number(grantAmount);
    if (!amt) return;
    await runTransaction(
      ref(db, `users/${selectedCitizen.uid}/balances/${grantCurrency}`),
      (c) => (Number(c) || 0) + amt
    );
    const txRef = push(ref(db, 'transactions'));
    await set(txRef, {
      id: txRef.key,
      type: 'SALARY',
      fromUid: 'TREASURY',
      fromName: '最高管理員撥款',
      toUid: selectedCitizen.uid,
      toName: selectedCitizen.displayName,
      amount: amt,
      currency: grantCurrency,
      tax: 0,
      note: grantNote,
      createdAt: Date.now(),
    });
    await sendNotification(selectedCitizen.uid, {
      type: 'SALARY',
      title: `收到國庫撥款 ${amt} ${grantCurrency}`,
      message: grantNote,
      link: '/finance',
    });
    addToast(`已撥款 ${amt} ${grantCurrency} 給 ${selectedCitizen.displayName}`, 'success');
  };

  const handleAdjustHonor = async () => {
    if (!selectedCitizen) return;
    const delta = Number(honorDelta);
    await runTransaction(ref(db, `users/${selectedCitizen.uid}/honorPoints`), (c) => (Number(c) || 100) + delta);
    const logRef = push(ref(db, 'honorLogs'));
    await set(logRef, {
      id: logRef.key,
      targetUid: selectedCitizen.uid,
      targetName: selectedCitizen.displayName,
      delta,
      reason: honorReason,
      createdAt: Date.now(),
    });
    addToast('榮譽值異動已更新', 'success');
  };

  const handleToggleMedal = async (medalId) => {
    if (!selectedCitizen) return;
    const cur = selectedCitizen.medals || [];
    const next = cur.includes(medalId) ? cur.filter((id) => id !== medalId) : [...cur, medalId];
    await update(ref(db, `users/${selectedCitizen.uid}`), { medals: next });
    addToast('公民勳章已更新', 'success');
  };

  const handleIssueWanted = async (active) => {
    if (!selectedCitizen) return;
    await update(ref(db, `users/${selectedCitizen.uid}`), {
      wanted: {
        active,
        reason: active ? wantedReason || '違反帝國重大法令' : '',
        reward: Number(wantedReward || 5000),
      },
    });
    if (active) {
      const cRef = push(ref(db, 'courtCases'));
      await set(cRef, {
        id: cRef.key,
        targetUid: selectedCitizen.uid,
        targetName: selectedCitizen.displayName,
        verdict: '通緝發布',
        summary: wantedReason || '最高法院簽發通緝令',
        createdAt: Date.now(),
      });
    }
    addToast(active ? '已簽發帝國通緝令' : '已撤銷通緝令', 'success');
  };

  const handleMemorialDecision = async (m, approved) => {
    const reply = replyDrafts[m.id] || (approved ? '准奏，依擬辦理。' : '著再議。');
    await update(ref(db, `memorials/${m.id}`), {
      status: approved ? 'APPROVED' : 'REJECTED',
      imperialReply: reply,
      reviewedAt: Date.now(),
    });
    await sendNotification(m.authorUid, {
      type: 'MEMORIAL',
      title: `奏摺御批通知：《${m.title}》`,
      message: `${approved ? '御批核准' : '御批駁回'}：${reply}`,
      link: '/justice-cabinet',
    });
    addToast('奏摺御批已完成', 'success');
  };

  const handleSaveEmpireSettings = async () => {
    await update(ref(db, 'config'), {
      empires: { CE: ceForm, WE: weForm },
      isolation: isoForm,
      'nationalDayEnvelope/amountCED': Number(envForm.amountCED),
      'nationalDayEnvelope/amountWED': Number(envForm.amountWED),
    });
    addToast('雙帝國設定、國旗國歌與隔離權限已全面生效！', 'success');
  };

  const handleAddRank = async (e) => {
    e.preventDefault();
    if (!rankName.trim()) return;
    const newRef = push(ref(db, 'config/ranks'));
    await set(newRef, {
      id: newRef.key,
      name: rankName.trim(),
      order: Number(rankOrder || 1),
      empire: 'BOTH',
      insigniaUrl: rankInsignia,
    });
    setRankName('');
    setRankInsignia('');
    addToast('自創軍階已新增', 'success');
  };

  const handleAddLaw = async (e) => {
    e.preventDefault();
    if (!lawTitle.trim() || !lawContent.trim()) return;
    const newRef = push(ref(db, 'laws'));
    await set(newRef, {
      id: newRef.key,
      empire: lawEmpire,
      chapter: lawChapter.trim() || '增補憲章條文',
      title: lawTitle.trim(),
      content: lawContent.trim(),
      updatedAt: Date.now(),
    });
    setLawTitle('');
    setLawContent('');
    addToast('憲法條文已新增', 'success');
  };

  const handleAddShopItem = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    const newRef = push(ref(db, 'shopItems'));
    const payload = {
      id: newRef.key,
      name: newItem.name.trim(),
      category: newItem.category,
      price: Number(newItem.price || 100),
      currency: newItem.currency,
      description: newItem.description.trim(),
      active: true,
    };
    if (newItem.category === 'CUSTOM_TITLE') payload.titleValue = newItem.titleValue || newItem.name;
    if (newItem.category === 'PASSPORT_THEME') payload.themeKey = newItem.themeKey;
    if (newItem.category === 'CHAT_GLOW') payload.glowKey = newItem.glowKey;
    if (newItem.category === 'LAND_DEED') {
      payload.mapCoord = {
        x: Number(newItem.mapX),
        y: Number(newItem.mapY),
        province: newItem.province,
      };
      await set(ref(db, `mapMarkers/marker_${newRef.key}`), {
        id: `marker_${newRef.key}`,
        type: 'LAND_PLOT',
        empire: newItem.currency === 'WED' ? 'WE' : 'CE',
        name: payload.name,
        governor: newItem.province,
        description: payload.description,
        shopItemId: newRef.key,
        price: payload.price,
        currency: payload.currency,
        x: Number(newItem.mapX),
        y: Number(newItem.mapY),
        ownerUid: '',
        ownerName: '',
      });
    }
    await set(newRef, payload);
    setNewItem((prev) => ({ ...prev, name: '', description: '' }));
    addToast('商品已上架至帝國商城', 'success');
  };

  const handleMapClickPick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setMarkerDraft((prev) => ({ ...prev, x, y }));
  };

  const handleCreateMapMarker = async (e) => {
    e.preventDefault();
    if (!markerDraft.name.trim()) return;
    const id = `marker_${Date.now()}`;
    await set(ref(db, `mapMarkers/${id}`), {
      ...markerDraft,
      id,
      ownerUid: '',
      ownerName: '',
    });
    if (markerDraft.type === 'LAND_PLOT') {
      const shopId = id.replace('marker_', '');
      await set(ref(db, `shopItems/${shopId}`), {
        id: shopId,
        name: markerDraft.name,
        category: 'LAND_DEED',
        price: Number(markerDraft.price || 2000),
        currency: markerDraft.currency,
        description: markerDraft.description || '領土地圖可購地塊',
        mapCoord: { x: markerDraft.x, y: markerDraft.y, province: markerDraft.governor || '直轄省' },
        active: true,
      });
    }
    setMarkerDraft((prev) => ({ ...prev, name: '', description: '' }));
    addToast('領土地圖標記已新增！', 'success');
  };

  const handleSendEbs = async (active) => {
    if (active && !ebsMsg.trim()) {
      addToast('請輸入緊急廣播訊息內容', 'error');
      return;
    }
    await set(ref(db, 'config/ebs'), {
      active,
      id: active ? `ebs_${Date.now()}` : '',
      title: ebsTitle,
      message: ebsMsg,
      issuedAt: Date.now(),
    });
    addToast(active ? '緊急廣播已全網推播！' : '已解除緊急廣播', 'success');
  };

  const handleExportDatabase = async () => {
    const snap = await get(ref(db, '/'));
    const data = snap.exists() ? snap.val() : {};
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `empire-db-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('整個國家資料庫 JSON 已匯出下載！', 'success');
  };

  const handleRestoreDatabase = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await set(ref(db, '/'), parsed);
      addToast('國家資料庫已成功還原！', 'success');
    } catch (err) {
      addToast(err.message || 'JSON 格式錯誤，還原失敗', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-300">
            <Crown className="w-4 h-4" /> SUPER ADMIN EXCLUSIVE CONSOLE
          </span>
          <h1 className="text-2xl font-black text-white">唯一最高管理員總控台</h1>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl glass-panel p-2">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Approvals */}
      {tab === 'approvals' && (
        <div className="space-y-6">
          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-4">
              入籍待審核與發證 ({pendingUsers.length})
            </h2>
            {pendingUsers.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">目前沒有待審核的入籍申請</p>
            ) : (
              <div className="space-y-4">
                {pendingUsers.map((u) => {
                  const d = getDraft(u);
                  return (
                    <div
                      key={u.uid}
                      className="rounded-2xl bg-white/5 border border-amber-400/30 p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {u.avatarUrl ? (
                            <img
                              src={u.avatarUrl}
                              alt={u.displayName}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-amber-300">
                              {u.displayName?.[0]}
                            </div>
                          )}
                          <div>
                            <h3 className="font-bold text-white">
                              {u.displayName} ({u.empire})
                            </h3>
                            <p className="text-xs text-slate-400">
                              帳號：{u.email} ・ 生日：{u.birthDate} ・ 城市：{u.city}
                            </p>
                            <p className="text-xs text-slate-300 mt-0.5">{u.bio}</p>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-xs">
                        <div>
                          <label className="text-slate-400 block mb-1">國民編號</label>
                          <input
                            type="text"
                            value={d.citizenId}
                            onChange={(e) => setDraftField(u, 'citizenId', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">護照號碼</label>
                          <input
                            type="text"
                            value={d.passportNo}
                            onChange={(e) => setDraftField(u, 'passportNo', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">官職／爵位</label>
                          <input
                            type="text"
                            value={d.officialTitle}
                            onChange={(e) => setDraftField(u, 'officialTitle', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                          />
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">系統角色</label>
                          <select
                            value={d.role}
                            onChange={(e) => setDraftField(u, 'role', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2 py-1.5 text-white"
                          >
                            <option value="CITIZEN">一般公民</option>
                            <option value="MINISTER">內閣官員 / 部長</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">軍種 / 初始軍階</label>
                          <select
                            value={d.branch}
                            onChange={(e) => setDraftField(u, 'branch', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2 py-1.5 text-white"
                          >
                            <option value="NONE">文職 (無軍籍)</option>
                            <option value="ARMY">陸軍</option>
                            <option value="NAVY">海軍</option>
                            <option value="AIR_FORCE">空軍</option>
                            <option value="ROYAL_GUARD">皇家禁衛軍</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-slate-400 block mb-1">開局啟動資金</label>
                          <input
                            type="number"
                            value={d.startingFunds}
                            onChange={(e) => setDraftField(u, 'startingFunds', e.target.value)}
                            className="w-full rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveCitizen(u)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                        >
                          <CheckCircle2 className="w-4 h-4" /> 核准並發證
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectOrRevoke(u, 'REVOKED')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600/25 border border-rose-500/40 text-rose-200 font-bold text-xs"
                        >
                          <XCircle className="w-4 h-4" /> 駁回 / 封鎖
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>

          <GlassCard>
            <h2 className="text-lg font-bold text-white mb-4">
              跨國簽證與歸化移民審核 ({pendingVisas.length})
            </h2>
            {pendingVisas.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">無待審核簽證申請</p>
            ) : (
              <div className="space-y-3">
                {pendingVisas.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl bg-white/5 border border-white/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-white">
                        {v.applicantName} ({v.citizenId}) — 申請 {v.type} → {v.targetEmpire}
                      </p>
                      <p className="text-slate-300 mt-0.5">{v.purpose}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleVisaDecision(v, true)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                      >
                        核准並自動蓋章
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVisaDecision(v, false)}
                        className="px-3 py-1.5 rounded-lg bg-rose-600/30 text-rose-200 font-bold"
                      >
                        駁回
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      {/* 2. Citizen management */}
      {tab === 'citizens' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-4 space-y-2">
            <h2 className="text-base font-bold text-white mb-2">選擇公民 ({activeUsers.length})</h2>
            <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
              {activeUsers.map((u) => (
                <button
                  key={u.uid}
                  type="button"
                  onClick={() => setEditUid(u.uid)}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-xs border transition ${
                    selectedCitizen?.uid === u.uid
                      ? 'bg-amber-500/20 border-amber-400 text-white font-bold'
                      : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between">
                    <span>{u.displayName}</span>
                    <span className="font-mono text-amber-300">{u.citizenId}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {u.empire} ・ {u.officialTitle}
                  </p>
                </button>
              ))}
            </div>
          </GlassCard>

          {selectedCitizen && (
            <GlassCard className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-lg font-black text-white">{selectedCitizen.displayName}</h3>
                  <p className="text-xs text-slate-400">
                    CED: {selectedCitizen.balances?.CED ?? 0} ｜ WED: {selectedCitizen.balances?.WED ?? 0} ｜
                    榮譽值: {selectedCitizen.honorPoints ?? 100}
                  </p>
                </div>
                {selectedCitizen.uid !== userProfile?.uid && (
                  <button
                    type="button"
                    onClick={() =>
                      handleRejectOrRevoke(
                        selectedCitizen,
                        selectedCitizen.status === 'REVOKED' ? 'ACTIVE' : 'REVOKED'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-rose-600/30 border border-rose-500/40 text-xs font-bold text-rose-200"
                  >
                    {selectedCitizen.status === 'REVOKED' ? '恢復公民籍' : '吊銷證件'}
                  </button>
                )}
              </div>

              {/* Official Title & Military Rank */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">官職／爵位</label>
                  <input
                    type="text"
                    defaultValue={selectedCitizen.officialTitle}
                    onBlur={(e) =>
                      update(ref(db, `users/${selectedCitizen.uid}`), { officialTitle: e.target.value })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">軍種編制</label>
                  <select
                    value={selectedCitizen.military?.branch || 'NONE'}
                    onChange={(e) =>
                      update(ref(db, `users/${selectedCitizen.uid}/military`), {
                        branch: e.target.value,
                        serviceNo:
                          selectedCitizen.military?.serviceNo ||
                          generateServiceNumber(selectedCitizen.empire, usersMap),
                      })
                    }
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  >
                    <option value="NONE">無軍籍</option>
                    <option value="ARMY">陸軍</option>
                    <option value="NAVY">海軍</option>
                    <option value="AIR_FORCE">空軍</option>
                    <option value="ROYAL_GUARD">皇家禁衛軍</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">親自授階</label>
                  <select
                    value={selectedCitizen.military?.rankId || ''}
                    onChange={(e) => {
                      update(ref(db, `users/${selectedCitizen.uid}/military`), {
                        rankId: e.target.value,
                        serviceNo:
                          selectedCitizen.military?.serviceNo ||
                          generateServiceNumber(selectedCitizen.empire, usersMap),
                      });
                      addToast('已為公民授階！', 'success');
                    }}
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  >
                    <option value="">未授階</option>
                    {ranksList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Grant salary/bonus */}
              <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2">
                <p className="text-xs font-bold text-amber-300">手動發薪 / 發獎金 / 資金調整</p>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    type="number"
                    value={grantAmount}
                    onChange={(e) => setGrantAmount(e.target.value)}
                    className="rounded-lg bg-slate-900 border border-white/15 px-2.5 py-2 text-white"
                  />
                  <select
                    value={grantCurrency}
                    onChange={(e) => setGrantCurrency(e.target.value)}
                    className="rounded-lg bg-slate-900 border border-white/15 px-2.5 py-2 text-white"
                  >
                    <option value="CED">CED</option>
                    <option value="WED">WED</option>
                  </select>
                  <input
                    type="text"
                    value={grantNote}
                    onChange={(e) => setGrantNote(e.target.value)}
                    className="rounded-lg bg-slate-900 border border-white/15 px-2.5 py-2 text-white"
                  />
                  <button
                    type="button"
                    onClick={handleGrantFunds}
                    className="rounded-lg bg-amber-500 text-slate-950 font-bold py-2"
                  >
                    執行撥款
                  </button>
                </div>
              </div>

              {/* Honor points & Medals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-emerald-300">榮譽信用值加減</p>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={honorDelta}
                      onChange={(e) => setHonorDelta(e.target.value)}
                      className="w-20 rounded-lg bg-slate-900 border border-white/15 px-2 py-1.5 text-white"
                    />
                    <input
                      type="text"
                      value={honorReason}
                      onChange={(e) => setHonorReason(e.target.value)}
                      className="flex-1 rounded-lg bg-slate-900 border border-white/15 px-2 py-1.5 text-white"
                    />
                    <button
                      type="button"
                      onClick={handleAdjustHonor}
                      className="px-3 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                    >
                      套用
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-amber-300 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> 頒發帝國勳章
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {medalsList.map((m) => {
                      const has = (selectedCitizen.medals || []).includes(m.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleToggleMedal(m.id)}
                          className={`px-2.5 py-1 rounded-lg border transition ${
                            has
                              ? 'bg-amber-500/25 border-amber-400 text-amber-200 font-bold'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          {m.icon} {m.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Wanted */}
              <div className="rounded-xl bg-rose-950/25 border border-rose-500/35 p-3.5 space-y-2 text-xs">
                <p className="font-bold text-rose-300">司法通緝令發布</p>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={wantedReason}
                    onChange={(e) => setWantedReason(e.target.value)}
                    placeholder="罪名事由..."
                    className="flex-1 rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                  />
                  <input
                    type="number"
                    value={wantedReward}
                    onChange={(e) => setWantedReward(e.target.value)}
                    className="w-24 rounded-lg bg-slate-900 border border-white/15 px-2.5 py-1.5 text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleIssueWanted(true)}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold"
                  >
                    發布通緝
                  </button>
                  {selectedCitizen.wanted?.active && (
                    <button
                      type="button"
                      onClick={() => handleIssueWanted(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-700 text-white font-bold"
                    >
                      撤銷通緝
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* 3. Memorials */}
      {tab === 'memorials' && (
        <GlassCard className="space-y-4">
          <h2 className="text-lg font-bold text-white">內閣奏摺御批中心</h2>
          {memorials.map((m) => (
            <div key={m.id} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-white">{m.title}</h3>
                <span className="text-xs text-amber-300">
                  {m.authorName} ({m.authorTitle}) ・ {m.status}
                </span>
              </div>
              <p className="text-xs text-slate-300">{m.content}</p>
              {m.status === 'PENDING' && (
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={replyDrafts[m.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="輸入硃批御示..."
                    className="flex-1 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleMemorialDecision(m, true)}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                  >
                    御批核准
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMemorialDecision(m, false)}
                    className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
                  >
                    駁回
                  </button>
                </div>
              )}
            </div>
          ))}
        </GlassCard>
      )}

      {/* 4. Empires & Isolation */}
      {tab === 'empires' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[
              { code: 'CE', label: '大張帝國 (CHANG EMPIRE)', state: ceForm, setter: setCeForm },
              { code: 'WE', label: '大吳帝國 (WU EMPIRE)', state: weForm, setter: setWeForm },
            ].map((item) => (
              <GlassCard key={item.code} className="space-y-3">
                <h2 className="text-base font-bold text-white">{item.label} 設定</h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">建國紀念日（紀年基準）</label>
                    <input
                      type="date"
                      value={item.state.foundingDate || ''}
                      onChange={(e) => item.setter({ ...item.state, foundingDate: e.target.value })}
                      className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">帝國紀年名稱</label>
                    <input
                      type="text"
                      value={item.state.eraName || ''}
                      onChange={(e) => item.setter({ ...item.state, eraName: e.target.value })}
                      className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">國歌音檔網址 (MP3 / OGG URL，留空使用內建禮樂)</label>
                  <input
                    type="url"
                    value={item.state.anthemUrl || ''}
                    onChange={(e) => item.setter({ ...item.state, anthemUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                  />
                </div>
                <ImageUploader
                  label="國旗圖片（ImgBB）"
                  value={item.state.flagUrl || ''}
                  onChange={(url) => item.setter({ ...item.state, flagUrl: url })}
                />
                <ImageUploader
                  label="國徽圖片（ImgBB）"
                  value={item.state.emblemUrl || ''}
                  onChange={(url) => item.setter({ ...item.state, emblemUrl: url })}
                />
              </GlassCard>
            ))}
          </div>

          <GlassCard className="space-y-4">
            <h2 className="text-base font-bold text-white">跨國版面隔離權限與國慶紅包設定</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { key: 'isolateNews', label: '隔離跨國官方日報（僅看本國）' },
                { key: 'isolateDiplomacy', label: '封鎖雙帝國外交大廳聊天室' },
                { key: 'isolateLaws', label: '隔離跨國憲法檢視' },
              ].map((sw) => (
                <label
                  key={sw.key}
                  className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 p-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(isoForm[sw.key])}
                    onChange={(e) => setIsoForm({ ...isoForm, [sw.key]: e.target.checked })}
                    className="accent-amber-400 w-4 h-4"
                  />
                  <span className="text-slate-200">{sw.label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">國慶紅包 (CED)</label>
                <input
                  type="number"
                  value={envForm.amountCED}
                  onChange={(e) => setEnvForm({ ...envForm, amountCED: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">國慶紅包 (WED)</label>
                <input
                  type="number"
                  value={envForm.amountWED}
                  onChange={(e) => setEnvForm({ ...envForm, amountWED: e.target.value })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveEmpireSettings}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
            >
              儲存並套用雙帝國設定
            </button>
          </GlassCard>
        </div>
      )}

      {/* 5. Ranks & Laws Editor */}
      {tab === 'ranks' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard className="space-y-4">
            <h2 className="text-base font-bold text-white">自創軍階編輯器</h2>
            <form onSubmit={handleAddRank} className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={rankName}
                  onChange={(e) => setRankName(e.target.value)}
                  placeholder="軍階名稱 (例：皇家大將軍)"
                  className="col-span-2 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                  required
                />
                <input
                  type="number"
                  value={rankOrder}
                  onChange={(e) => setRankOrder(e.target.value)}
                  placeholder="排序"
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>
              <ImageUploader label="軍階肩章圖示 (ImgBB)" value={rankInsignia} onChange={setRankInsignia} />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
              >
                新增軍階
              </button>
            </form>

            <div className="space-y-2 pt-3 border-t border-white/10">
              {ranksList.map((r) => (
                <div key={r.id} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs">
                  <div className="flex items-center gap-2">
                    {r.insigniaUrl && <img src={r.insigniaUrl} alt={r.name} className="w-7 h-7 rounded" />}
                    <span className="font-mono text-amber-300">#{r.order}</span>
                    <span className="font-bold text-white">{r.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(ref(db, `config/ranks/${r.id}`))}
                    className="text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <h2 className="text-base font-bold text-white">帝國憲法與律法條文編輯器</h2>
            <form onSubmit={handleAddLaw} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={lawEmpire}
                  onChange={(e) => setLawEmpire(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="BOTH">雙帝國共同憲章</option>
                  <option value="CE">大張帝國律法</option>
                  <option value="WE">大吳帝國律法</option>
                </select>
                <input
                  type="text"
                  value={lawChapter}
                  onChange={(e) => setLawChapter(e.target.value)}
                  placeholder="章節名稱"
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
              <input
                type="text"
                value={lawTitle}
                onChange={(e) => setLawTitle(e.target.value)}
                placeholder="條文標題"
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                required
              />
              <textarea
                rows={3}
                value={lawContent}
                onChange={(e) => setLawContent(e.target.value)}
                placeholder="條文內容..."
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                required
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">
                發布憲法條文
              </button>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto pt-2 border-t border-white/10">
              {laws.map((l) => (
                <div key={l.id} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs">
                  <span className="truncate text-white font-semibold">{l.title}</span>
                  <button
                    type="button"
                    onClick={() => remove(ref(db, `laws/${l.id}`))}
                    className="text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 6. Economy & Shop */}
      {tab === 'economy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-bold text-white">外匯匯率與稅率設定</h2>
            <div className="space-y-2.5 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">1 CED 兌換 WED</label>
                <input
                  type="number"
                  step="0.01"
                  value={fxForm.CED_TO_WED}
                  onChange={(e) => setFxForm({ ...fxForm, CED_TO_WED: Number(e.target.value) })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">1 WED 兌換 CED</label>
                <input
                  type="number"
                  step="0.01"
                  value={fxForm.WED_TO_CED}
                  onChange={(e) => setFxForm({ ...fxForm, WED_TO_CED: Number(e.target.value) })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">公民轉帳稅率 (例如 0.05 = 5%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={fxForm.taxRate}
                  onChange={(e) => setFxForm({ ...fxForm, taxRate: Number(e.target.value) })}
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  await set(ref(db, 'config/exchangeRate'), fxForm);
                  addToast('中央銀行匯率與稅率已更新', 'success');
                }}
                className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold"
              >
                儲存匯率設定
              </button>
            </div>
          </GlassCard>

          <GlassCard className="lg:col-span-7 space-y-4">
            <h2 className="text-base font-bold text-white">商城商品上架管理</h2>
            <form onSubmit={handleAddShopItem} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <input
                type="text"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                placeholder="商品名稱"
                className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                required
              />
              <select
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              >
                <option value="CUSTOM_TITLE">自訂稱號</option>
                <option value="PASSPORT_THEME">護照封面</option>
                <option value="CHAT_GLOW">聊天室發光名稱</option>
                <option value="LAND_DEED">虛擬土地權狀 (同步領土地圖)</option>
              </select>
              <input
                type="number"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                placeholder="價格"
                className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              />
              <select
                value={newItem.currency}
                onChange={(e) => setNewItem({ ...newItem, currency: e.target.value })}
                className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              >
                <option value="CED">張幣 (CED)</option>
                <option value="WED">吳幣 (WED)</option>
              </select>
              {newItem.category === 'LAND_DEED' && (
                <>
                  <input
                    type="number"
                    value={newItem.mapX}
                    onChange={(e) => setNewItem({ ...newItem, mapX: e.target.value })}
                    placeholder="地圖 X% (0-100)"
                    className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  />
                  <input
                    type="number"
                    value={newItem.mapY}
                    onChange={(e) => setNewItem({ ...newItem, mapY: e.target.value })}
                    placeholder="地圖 Y% (0-100)"
                    className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  />
                </>
              )}
              <input
                type="text"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                placeholder="商品描述..."
                className="sm:col-span-2 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              />
              <button
                type="submit"
                className="sm:col-span-2 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold"
              >
                上架商品
              </button>
            </form>

            <div className="space-y-2 max-h-52 overflow-y-auto pt-2 border-t border-white/10">
              {shopItems.map((it) => (
                <div key={it.id} className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2 text-xs">
                  <span className="text-white font-semibold">
                    {it.name} ({it.price} {it.currency})
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(ref(db, `shopItems/${it.id}`))}
                    className="text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 7. Map Marker Editor */}
      {tab === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <GlassCard className="lg:col-span-7 space-y-3">
            <h2 className="text-base font-bold text-white">點擊領土地圖選取座標 ({markerDraft.x}%, {markerDraft.y}%)</h2>
            <ImageUploader
              label="自訂領土地圖底圖（ImgBB）"
              value={config.mapImageUrl || ''}
              onChange={(url) => update(ref(db, 'config'), { mapImageUrl: url })}
              compact
            />
            <div
              onClick={handleMapClickPick}
              className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-amber-400/40 cursor-crosshair bg-slate-950"
            >
              <img
                src={config.mapImageUrl || DEFAULT_WORLD_MAP_SVG}
                alt="map"
                className="w-full h-full object-cover pointer-events-none"
              />
              {mapMarkers.map((m) => (
                <div
                  key={m.id}
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-black"
                  title={m.name}
                />
              ))}
              <div
                style={{ left: `${markerDraft.x}%`, top: `${markerDraft.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-rose-500 border-2 border-white animate-ping"
              />
            </div>
          </GlassCard>

          <GlassCard className="lg:col-span-5 space-y-3">
            <h2 className="text-base font-bold text-white">新增地圖標記點</h2>
            <form onSubmit={handleCreateMapMarker} className="space-y-2.5 text-xs">
              <input
                type="text"
                value={markerDraft.name}
                onChange={(e) => setMarkerDraft({ ...markerDraft, name: e.target.value })}
                placeholder="省分 / 城市 / 地塊名稱"
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={markerDraft.type}
                  onChange={(e) => setMarkerDraft({ ...markerDraft, type: e.target.value })}
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="PROVINCE">省分 / 城市標記</option>
                  <option value="LAND_PLOT">可購買地塊 (同步商城)</option>
                </select>
                <select
                  value={markerDraft.empire}
                  onChange={(e) => setMarkerDraft({ ...markerDraft, empire: e.target.value })}
                  className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                >
                  <option value="CE">大張帝國</option>
                  <option value="WE">大吳帝國</option>
                  <option value="BOTH">中性區域</option>
                </select>
              </div>
              <input
                type="text"
                value={markerDraft.governor}
                onChange={(e) => setMarkerDraft({ ...markerDraft, governor: e.target.value })}
                placeholder="總督姓名 / 隸屬省分"
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              />
              {markerDraft.type === 'LAND_PLOT' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={markerDraft.price}
                    onChange={(e) => setMarkerDraft({ ...markerDraft, price: e.target.value })}
                    className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  />
                  <select
                    value={markerDraft.currency}
                    onChange={(e) => setMarkerDraft({ ...markerDraft, currency: e.target.value })}
                    className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
                  >
                    <option value="CED">CED</option>
                    <option value="WED">WED</option>
                  </select>
                </div>
              )}
              <textarea
                rows={2}
                value={markerDraft.description}
                onChange={(e) => setMarkerDraft({ ...markerDraft, description: e.target.value })}
                placeholder="區域介紹..."
                className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-white"
              />
              <button type="submit" className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold">
                新增至領土地圖
              </button>
            </form>

            <div className="space-y-1.5 max-h-40 overflow-y-auto pt-2 border-t border-white/10">
              {mapMarkers.map((m) => (
                <div key={m.id} className="flex justify-between items-center text-xs bg-white/5 rounded-lg px-2.5 py-1.5">
                  <span className="truncate text-slate-200">{m.name}</span>
                  <button
                    type="button"
                    onClick={() => remove(ref(db, `mapMarkers/${m.id}`))}
                    className="text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 8. EBS & Intel */}
      {tab === 'ebs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <GlassCard className="space-y-3">
            <h2 className="text-base font-bold text-rose-300 flex items-center gap-2">
              <Radio className="w-4 h-4" /> 緊急廣播系統 (EBS)
            </h2>
            <p className="text-xs text-slate-400">
              發送後，所有線上公民畫面將強制彈出紅黑警示彈窗並播放警報音。
            </p>
            <input
              type="text"
              value={ebsTitle}
              onChange={(e) => setEbsTitle(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={4}
              value={ebsMsg}
              onChange={(e) => setEbsMsg(e.target.value)}
              placeholder="輸入最高緊急廣播指令內容..."
              className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSendEbs(true)}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm"
              >
                立即發送全網緊急廣播
              </button>
              <button
                type="button"
                onClick={() => handleSendEbs(false)}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-200 font-bold text-sm"
              >
                解除廣播
              </button>
            </div>
          </GlassCard>

          <GlassCard className="space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-amber-400" /> 情報局匿名密報閱覽室 ({intelReports.length})
            </h2>
            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {intelReports.map((r) => (
                <div key={r.id} className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs">
                  <div className="flex justify-between font-bold text-amber-300">
                    <span>{r.subject}</span>
                    <span className="text-slate-500 font-normal">
                      {new Date(r.createdAt).toLocaleString('zh-TW')}
                    </span>
                  </div>
                  <p className="text-slate-200 mt-1 whitespace-pre-wrap">{r.content}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 9. Database JSON Backup & Restore */}
      {tab === 'backup' && (
        <GlassCard className="space-y-4 max-w-2xl">
          <h2 className="text-lg font-bold text-white">國家資料庫一鍵匯出與還原 (JSON)</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            可完整匯出 Firebase Realtime Database 所有雙帝國資料（含公民、設定、銀行明細、條約、憲法、編年史），並於災難復原時透過 JSON 檔案直接寫回覆蓋還原。
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportDatabase}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
            >
              <Download className="w-4 h-4" /> 一鍵匯出整個國家資料庫 (JSON)
            </button>

            <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm cursor-pointer">
              <Upload className="w-4 h-4 text-rose-400" /> 選擇備份 JSON 還原資料庫
              <input type="file" accept="application/json" onChange={handleRestoreDatabase} className="hidden" />
            </label>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
