import React, { useEffect, useState } from 'react';
import { BookText, History, MapPin, Newspaper, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { onValue, push, ref, set } from 'firebase/database';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';
import ImageUploader from '../components/common/ImageUploader';
import Modal from '../components/common/Modal';
import { DEFAULT_WORLD_MAP_SVG } from '../config/defaults';
import { formatTimeAgo } from '../utils/era';
import { logChronicle } from '../utils/helpers';

export default function CultureTerritoryPage() {
  const { authUser, userProfile, isSuperAdmin } = useAuth();
  const { config, addToast } = useEmpire();

  const [tab, setTab] = useState('news'); // news | laws | chronicles | map
  const [newsList, setNewsList] = useState([]);
  const [laws, setLaws] = useState([]);
  const [chronicles, setChronicles] = useState([]);
  const [markers, setMarkers] = useState([]);

  // News publish form
  const [newsEmpire, setNewsEmpire] = useState(userProfile?.empire || 'CE');
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsImg, setNewsImg] = useState('');

  // Map marker inspect
  const [selectedMarker, setSelectedMarker] = useState(null);

  useEffect(() => {
    const u1 = onValue(ref(db, 'news'), (s) => {
      const v = s.exists() ? s.val() : {};
      setNewsList(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const u2 = onValue(ref(db, 'laws'), (s) => {
      const v = s.exists() ? s.val() : {};
      setLaws(Object.values(v));
    });
    const u3 = onValue(ref(db, 'chronicles'), (s) => {
      const v = s.exists() ? s.val() : {};
      setChronicles(Object.values(v).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)));
    });
    const u4 = onValue(ref(db, 'mapMarkers'), (s) => {
      const v = s.exists() ? s.val() : {};
      setMarkers(Object.values(v));
    });
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, []);

  const canPublishNews = isSuperAdmin || userProfile?.role === 'MINISTER';

  const handlePublishNews = async (e) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsContent.trim()) return;
    const newRef = push(ref(db, 'news'));
    await set(newRef, {
      id: newRef.key,
      empire: newsEmpire,
      title: newsTitle.trim(),
      content: newsContent.trim(),
      imageUrl: newsImg,
      authorUid: authUser.uid,
      authorName: userProfile?.displayName,
      createdAt: Date.now(),
    });
    await logChronicle({
      empire: newsEmpire,
      category: 'NEWS',
      title: `官方日報頭條：${newsTitle.trim()}`,
      description: `由 ${userProfile?.displayName} 發布於 ${newsEmpire} 官方日報。`,
    });
    setNewsTitle('');
    setNewsContent('');
    setNewsImg('');
    addToast('官方日報頭條已發布！', 'success');
  };

  const isolateNews = Boolean(config?.isolation?.isolateNews) && !isSuperAdmin;
  const visibleNews = isolateNews
    ? newsList.filter((n) => n.empire === userProfile?.empire || n.empire === 'BOTH')
    : newsList;

  const mapBg = config?.mapImageUrl || DEFAULT_WORLD_MAP_SVG;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-white">文化、新聞與領土部</h1>
          <p className="text-xs text-slate-300 mt-0.5">
            官方日報・帝國憲法與律法・雙帝國編年史・互動式領土地圖與地塊查詢
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-white/5 border border-white/10 p-1">
          {[
            { id: 'news', label: '官方日報', icon: Newspaper },
            { id: 'laws', label: '帝國憲法條文', icon: BookText },
            { id: 'chronicles', label: '雙國編年史', icon: History },
            { id: 'map', label: '互動領土地圖', icon: MapPin },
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

      {/* Tab 1: Official Newspaper */}
      {tab === 'news' && (
        <div className="space-y-5">
          {canPublishNews && (
            <GlassCard>
              <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-amber-400" /> 發布帝國官方日報
              </h2>
              <form onSubmit={handlePublishNews} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newsEmpire}
                    onChange={(e) => setNewsEmpire(e.target.value)}
                    className="rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    <option value="CE">大張帝國日報 (CE)</option>
                    <option value="WE">大吳帝國日報 (WE)</option>
                    <option value="BOTH">雙帝國聯合頭條</option>
                  </select>
                  <input
                    type="text"
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="新聞標題..."
                    className="sm:col-span-2 rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                    required
                  />
                </div>
                <textarea
                  rows={3}
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  placeholder="撰寫官方新聞稿與公告..."
                  className="w-full rounded-xl bg-slate-900 border border-white/15 px-3 py-2 text-sm text-white"
                  required
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <ImageUploader label="新聞配圖（ImgBB）" value={newsImg} onChange={setNewsImg} compact />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm"
                  >
                    刊登日報
                  </button>
                </div>
              </form>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleNews.map((n) => (
              <GlassCard key={n.id} className="space-y-3">
                {n.imageUrl && (
                  <img
                    src={n.imageUrl}
                    alt={n.title}
                    className="w-full h-48 object-cover rounded-xl border border-white/10"
                  />
                )}
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`px-2 py-0.5 rounded font-bold ${
                      n.empire === 'WE'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {n.empire} 日報
                  </span>
                  <span className="text-slate-400">{formatTimeAgo(n.createdAt)}</span>
                </div>
                <h3 className="text-lg font-black text-white">{n.title}</h3>
                <p className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">{n.content}</p>
                <p className="text-[11px] text-slate-500">撰稿：{n.authorName}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Laws */}
      {tab === 'laws' && (
        <div className="space-y-4">
          {laws.map((law) => (
            <GlassCard key={law.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">{law.chapter}</span>
                <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono">{law.empire}</span>
              </div>
              <h3 className="text-base font-black text-white">{law.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{law.content}</p>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Tab 3: Chronicles */}
      {tab === 'chronicles' && (
        <GlassCard className="space-y-4">
          <h2 className="text-lg font-bold text-white">雙帝國歷史編年史時間軸</h2>
          <div className="relative pl-6 border-l-2 border-amber-400/30 space-y-5">
            {chronicles.map((c) => (
              <div key={c.id} className="relative">
                <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-950" />
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono">
                    {c.empire}
                  </span>
                  <span className="font-bold text-white">{c.title}</span>
                  <span className="text-slate-500 ml-auto">{formatTimeAgo(c.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">{c.description}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Tab 4: Interactive Territory Map */}
      {tab === 'map' && (
        <GlassCard className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">雙帝國互動式領土地圖</h2>
              <p className="text-xs text-slate-400">
                點擊地圖上的省分城市或可購地塊標記，檢視總督與地主資訊
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-amber-300">● 行政省分</span>
              <span className="inline-flex items-center gap-1 text-emerald-300">● 可購地塊</span>
              <span className="inline-flex items-center gap-1 text-rose-300">● 已歸屬私有領地</span>
            </div>
          </div>

          <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden border border-white/15 bg-slate-950">
            <img src={mapBg} alt="雙帝國領土地圖" className="w-full h-full object-cover" />

            {markers.map((m) => {
              const isLand = m.type === 'LAND_PLOT';
              const owned = Boolean(m.ownerUid);
              const pinColor = !isLand
                ? 'bg-amber-500 text-slate-950 border-amber-200'
                : owned
                ? 'bg-rose-600 text-white border-rose-200'
                : 'bg-emerald-500 text-slate-950 border-emerald-200';

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMarker(m)}
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-full border text-[11px] font-bold shadow-lg hover:scale-110 transition flex items-center gap-1 ${pinColor}`}
                >
                  <MapPin className="w-3 h-3" />
                  <span className="hidden sm:inline whitespace-nowrap">{m.name}</span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      )}

      <Modal
        open={Boolean(selectedMarker)}
        onClose={() => setSelectedMarker(null)}
        title={selectedMarker?.name || '區域詳情'}
      >
        {selectedMarker && (
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-3 text-xs bg-white/5 rounded-xl p-3 border border-white/10">
              <div>
                <p className="text-slate-400">所屬帝國</p>
                <p className="font-bold text-white">{selectedMarker.empire}</p>
              </div>
              <div>
                <p className="text-slate-400">省分／總督</p>
                <p className="font-bold text-amber-300">{selectedMarker.governor || '直轄區域'}</p>
              </div>
              <div>
                <p className="text-slate-400">座標位置</p>
                <p className="font-mono text-slate-200">
                  ({selectedMarker.x}%, {selectedMarker.y}%)
                </p>
              </div>
              <div>
                <p className="text-slate-400">土地權屬</p>
                <p className="font-bold text-emerald-300">
                  {selectedMarker.ownerName ? `地主：${selectedMarker.ownerName}` : '國有 / 尚未售出'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-300">{selectedMarker.description}</p>
            {selectedMarker.type === 'LAND_PLOT' && !selectedMarker.ownerUid && (
              <Link
                to="/finance"
                className="inline-block px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs"
              >
                前往財政部商城購買此地塊
              </Link>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
