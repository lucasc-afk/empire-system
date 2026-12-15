import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { EmpireProvider } from './contexts/EmpireContext';
import ToastContainer from './components/common/ToastContainer';
import AppShell from './components/layout/AppShell';
import GatewayPage from './pages/GatewayPage';
import PendingLobbyPage from './pages/PendingLobbyPage';
import VerifyPage from './pages/VerifyPage';
import DashboardPage from './pages/DashboardPage';
import CivilRegistryPage from './pages/CivilRegistryPage';
import DiplomacyPage from './pages/DiplomacyPage';
import DefensePage from './pages/DefensePage';
import FinancePage from './pages/FinancePage';
import JusticeCabinetPage from './pages/JusticeCabinetPage';
import CultureTerritoryPage from './pages/CultureTerritoryPage';
import StatisticsPage from './pages/StatisticsPage';
import AdminConsolePage from './pages/AdminConsolePage';

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-slate-300">
      <div className="w-10 h-10 rounded-full border-4 border-amber-400/30 border-t-amber-400 animate-spin" />
      <p className="text-xs font-mono tracking-widest">CONNECTING TO IMPERIAL NETWORK...</p>
    </div>
  );
}

function RootEntry() {
  const { authUser, userProfile, loading, isSuperAdmin } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!authUser) return <GatewayPage />;
  if (!isSuperAdmin && userProfile?.status !== 'ACTIVE') {
    return <Navigate to="/pending" replace />;
  }
  return <Navigate to="/dashboard" replace />;
}

function PendingRoute() {
  const { authUser, userProfile, loading, isSuperAdmin } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!authUser) return <Navigate to="/" replace />;
  if (isSuperAdmin || userProfile?.status === 'ACTIVE') {
    return <Navigate to="/dashboard" replace />;
  }
  return <PendingLobbyPage />;
}

function ActiveProtectedShell() {
  const { authUser, userProfile, loading, isSuperAdmin } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!authUser) return <Navigate to="/" replace />;
  if (!isSuperAdmin && userProfile?.status !== 'ACTIVE') {
    return <Navigate to="/pending" replace />;
  }
  return <AppShell />;
}

export default function App() {
  return (
    <AuthProvider>
      <EmpireProvider>
        <HashRouter>
          <Routes>
            <Route path="/verify/:citizenId" element={<VerifyPage />} />
            <Route path="/" element={<RootEntry />} />
            <Route path="/pending" element={<PendingRoute />} />

            <Route element={<ActiveProtectedShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/civil-registry" element={<CivilRegistryPage />} />
              <Route path="/diplomacy" element={<DiplomacyPage />} />
              <Route path="/defense" element={<DefensePage />} />
              <Route path="/finance" element={<FinancePage />} />
              <Route path="/justice-cabinet" element={<JusticeCabinetPage />} />
              <Route path="/culture-territory" element={<CultureTerritoryPage />} />
              <Route path="/statistics" element={<StatisticsPage />} />
              <Route path="/admin" element={<AdminConsolePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
        <ToastContainer />
      </EmpireProvider>
    </AuthProvider>
  );
}
