import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Coins, Users } from 'lucide-react';
import { onValue, ref } from 'firebase/database';
import { db } from '../config/firebase';
import { useEmpire } from '../contexts/EmpireContext';
import GlassCard from '../components/common/GlassCard';

export default function StatisticsPage() {
  const { config, usersList } = useEmpire();
  const [txCount, setTxCount] = useState(0);
  const [chronicleCount, setChronicleCount] = useState(0);
  const [treatyCount, setTreatyCount] = useState(0);

  useEffect(() => {
    const u1 = onValue(ref(db, 'transactions'), (s) =>
      setTxCount(s.exists() ? Object.keys(s.val()).length : 0)
    );
    const u2 = onValue(ref(db, 'chronicles'), (s) =>
      setChronicleCount(s.exists() ? Object.keys(s.val()).length : 0)
    );
    const u3 = onValue(ref(db, 'treaties'), (s) =>
      setTreatyCount(s.exists() ? Object.keys(s.val()).length : 0)
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const activeUsers = usersList.filter((u) => u.status === 'ACTIVE');
  const ceUsers = activeUsers.filter((u) => u.empire === 'CE');
  const weUsers = activeUsers.filter((u) => u.empire === 'WE');

  const cePrivateCed = ceUsers.reduce((acc, u) => acc + Number(u.balances?.CED || 0), 0);
  const wePrivateWed = weUsers.reduce((acc, u) => acc + Number(u.balances?.WED || 0), 0);
  const ceGdp = cePrivateCed + Number(config?.treasury?.CED || 0);
  const weGdp = wePrivateWed + Number(config?.treasury?.WED || 0);

  const ceMil = ceUsers.filter((u) => u.military?.branch && u.military.branch !== 'NONE').length;
  const weMil = weUsers.filter((u) => u.military?.branch && u.military.branch !== 'NONE').length;

  const popData = [
    { name: '大張帝國 (CE)', 人口: ceUsers.length, 現役軍人: ceMil },
    { name: '大吳帝國 (WE)', 人口: weUsers.length, 現役軍人: weMil },
  ];

  const gdpPieData = [
    { name: '大張民間資產', value: cePrivateCed, color: '#D4AF37' },
    { name: '大張國庫', value: Number(config?.treasury?.CED || 0), color: '#38BDF8' },
    { name: '大吳民間資產', value: wePrivateWed, color: '#E11D48' },
    { name: '大吳國庫', value: Number(config?.treasury?.WED || 0), color: '#FB7185' },
  ];

  const radarData = [
    { metric: '人口規模', CE: ceUsers.length * 20 + 20, WE: weUsers.length * 20 + 20 },
    { metric: 'GDP 實力', CE: Math.min(100, Math.round(ceGdp / 15000)), WE: Math.min(100, Math.round(weGdp / 15000)) },
    { metric: '軍事編制', CE: ceMil * 25 + 25, WE: weMil * 25 + 25 },
    {
      metric: '榮譽平均',
      CE: ceUsers.length ? Math.min(100, Math.round(ceUsers.reduce((a, u) => a + (u.honorPoints ?? 100), 0) / ceUsers.length)) : 50,
      WE: weUsers.length ? Math.min(100, Math.round(weUsers.reduce((a, u) => a + (u.honorPoints ?? 100), 0) / weUsers.length)) : 50,
    },
    { metric: '外交條約', CE: treatyCount * 15 + 40, WE: treatyCount * 15 + 40 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">國家統計局大數據儀表板</h1>
        <p className="text-xs text-slate-300 mt-0.5">
          即時統計雙帝國總人口、各國 GDP 總額（公民資產＋國庫）、國力對比與活躍度指標
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassCard className="p-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span>兩國總人口</span>
            <Users className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">{activeUsers.length}</p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span>大張 GDP 總額</span>
            <Coins className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-300 mt-2 font-mono">{ceGdp.toLocaleString()} CED</p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span>大吳 GDP 總額</span>
            <Coins className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-rose-300 mt-2 font-mono">{weGdp.toLocaleString()} WED</p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex justify-between text-xs text-slate-400">
            <span>政務活躍筆數</span>
            <BarChart3 className="w-4 h-4 text-sky-400" />
          </div>
          <p className="text-2xl font-black text-white mt-2 font-mono">{txCount + chronicleCount}</p>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard>
          <h2 className="text-sm font-bold text-white mb-4">雙帝國人口與軍力對比</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#CBD5E1" fontSize={12} />
                <YAxis stroke="#CBD5E1" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155' }} />
                <Legend />
                <Bar dataKey="人口" fill="#D4AF37" radius={[6, 6, 0, 0]} />
                <Bar dataKey="現役軍人" fill="#E11D48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard>
          <h2 className="text-sm font-bold text-white mb-4">雙國國庫與民間資產分布</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={gdpPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {gdpPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2">
          <h2 className="text-sm font-bold text-white mb-4">雙帝國綜合國力雷達對比圖</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.15)" />
                <PolarAngleAxis dataKey="metric" stroke="#E2E8F0" fontSize={12} />
                <Radar name="大張帝國 (CE)" dataKey="CE" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.35} />
                <Radar name="大吳帝國 (WE)" dataKey="WE" stroke="#E11D48" fill="#E11D48" fillOpacity={0.35} />
                <Legend />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', border: '1px solid #334155' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
