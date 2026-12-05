import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Menu, RotateCcw } from 'lucide-react';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Drawer from './components/Drawer';
import PolicyModal from './components/PolicyModal';
import {
  authenticateUser,
  clearSession,
  enterDemoSession,
  fetchPolizasDashboard,
  getStoredSession,
  resetDemoData
} from './services/policyService';

export default function App() {
  const [session, setSession] = useState(() => getStoredSession());
  const [authLoading, setAuthLoading] = useState(false);

  const [polizas, setPolizas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState('ALL');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedPoliza, setSelectedPoliza] = useState(null);
  const [drawerOpenInRenew, setDrawerOpenInRenew] = useState(false);
  const [editingPoliza, setEditingPoliza] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const isDemoMode = session?.mode === 'demo';

  const cargarPolizas = useCallback(
    async (mostrarSpinner = true) => {
      if (!session?.authenticated) return;
      if (mostrarSpinner) setLoading(true);
      try {
        const { data, switchedToDemo } = await fetchPolizasDashboard(isDemoMode);
        if (switchedToDemo) {
          setSession(getStoredSession());
        }
        setPolizas(data);

        setSelectedPoliza((prev) => {
          if (!prev) return null;
          return data.find((p) => p.id === prev.id) || prev;
        });
      } finally {
        if (mostrarSpinner) setLoading(false);
      }
    },
    [session?.authenticated, isDemoMode]
  );

  useEffect(() => {
    if (!session?.authenticated) return;
    let cancelled = false;
    fetchPolizasDashboard(isDemoMode).then(({ data, switchedToDemo }) => {
      if (cancelled) return;
      if (switchedToDemo) {
        setSession(getStoredSession());
      }
      setPolizas(data);
      setSelectedPoliza((prev) => {
        if (!prev) return null;
        return data.find((p) => p.id === prev.id) || prev;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [session?.authenticated, isDemoMode]);

  const handleLogin = async ({ email, password }) => {
    setAuthLoading(true);
    try {
      const nextSession = await authenticateUser({ email, password });
      setSession(nextSession);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEnterDemo = () => {
    const demoSession = enterDemoSession();
    setSession(demoSession);
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setPolizas([]);
    setSelectedPoliza(null);
    setIsModalOpen(false);
  };

  const handleResetDemo = () => {
    const freshPolicies = resetDemoData();
    setPolizas(freshPolicies);
    setSelectedPoliza(null);
  };

  const handleViewPoliza = (poliza) => {
    setDrawerOpenInRenew(false);
    setSelectedPoliza(poliza);
  };

  const handleRenewPoliza = (poliza) => {
    setDrawerOpenInRenew(true);
    setSelectedPoliza(poliza);
  };

  const handleEditPoliza = (poliza) => {
    setEditingPoliza(poliza);
    setIsModalOpen(true);
  };

  const handleNewPolicy = () => {
    setEditingPoliza(null);
    setIsModalOpen(true);
  };

  if (!session?.authenticated) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onEnterDemo={handleEnterDemo}
        loading={authLoading}
      />
    );
  }

  const viewTitles = {
    ALL: 'Cartera de Pólizas',
    EXPIRING: 'Próximas a Vencer y en Gracia',
    PENDING_RENEWAL: 'Renovaciones Pendientes'
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex">
      {/* Sidebar */}
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        onNewPolicy={handleNewPolicy}
        session={session}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Subtle Demo Mode Top Bar */}
        {isDemoMode && (
          <div className="bg-amber-50/90 border-b border-amber-200 px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-amber-800">
              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
              <span className="font-medium">Demo Mode (Preview Data)</span>
              <span className="hidden sm:inline text-amber-700">
                — Operando en memoria local sin conexión al backend.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex items-center gap-1 font-medium text-amber-800 hover:text-amber-950 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Restablecer datos
              </button>
            </div>
          </div>
        )}

        {/* Top Workspace Header */}
        <header className="h-16 bg-white border-b border-[#E5E7EB] px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-gray-100"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-[#111827] leading-tight">
                {viewTitles[activeView] || 'Cartera de Pólizas'}
              </h1>
              <p className="text-xs text-[#6B7280] hidden sm:block">
                Control de vencimientos, renovaciones y seguimiento comercial
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => cargarPolizas(true)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-gray-50 text-[#111827] text-xs font-medium px-3.5 py-2 transition-colors disabled:opacity-60 cursor-pointer shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#6B7280] ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Sincronizando...' : 'Sincronizar'}
          </button>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loading && polizas.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs p-12 text-center">
              <RefreshCw className="w-6 h-6 text-[#1E3A8A] animate-spin mx-auto mb-3" />
              <p className="text-sm font-medium text-[#111827]">
                Cargando cartera de pólizas...
              </p>
            </div>
          ) : (
            <Dashboard
              polizas={polizas}
              activeView={activeView}
              onViewPoliza={handleViewPoliza}
              onEditPoliza={handleEditPoliza}
              onRenewPoliza={handleRenewPoliza}
              onNewPolicy={handleNewPolicy}
            />
          )}
        </main>
      </div>

      {/* Policy Detail & Renewal Drawer */}
      {selectedPoliza && (
        <Drawer
          key={`${selectedPoliza.id}-${drawerOpenInRenew}`}
          poliza={selectedPoliza}
          initialShowRenovar={drawerOpenInRenew}
          isDemoMode={isDemoMode}
          onClose={() => setSelectedPoliza(null)}
          onRefresh={() => cargarPolizas(false)}
          onEdit={(p) => {
            setSelectedPoliza(null);
            handleEditPoliza(p);
          }}
        />
      )}

      {/* Create / Edit Policy Modal */}
      {isModalOpen && (
        <PolicyModal
          key={editingPoliza?.id || 'new'}
          poliza={editingPoliza}
          isDemoMode={isDemoMode}
          onClose={() => {
            setIsModalOpen(false);
            setEditingPoliza(null);
          }}
          onSaved={() => cargarPolizas(false)}
        />
      )}
    </div>
  );
}
