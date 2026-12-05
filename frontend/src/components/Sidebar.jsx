import {
  ShieldCheck,
  LayoutDashboard,
  Clock,
  RefreshCw,
  Plus,
  LogOut,
  X
} from 'lucide-react';

export default function Sidebar({
  activeView,
  onSelectView,
  onNewPolicy,
  session,
  onLogout,
  mobileOpen,
  onCloseMobile
}) {
  const navItems = [
    { id: 'ALL', label: 'Cartera de Pólizas', icon: LayoutDashboard },
    { id: 'EXPIRING', label: 'Próximas a Vencer', icon: Clock },
    { id: 'PENDING_RENEWAL', label: 'Renovaciones', icon: RefreshCw }
  ];

  const handleNavClick = (id) => {
    onSelectView(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0F1E36] text-slate-300 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white tracking-tight leading-none">
                Agente Motor
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Workspace Automotriz
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary CTA */}
        <div className="p-4">
          <button
            type="button"
            onClick={() => {
              onNewPolicy();
              if (onCloseMobile) onCloseMobile();
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white text-sm font-medium px-3.5 py-2.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nueva Póliza
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1">
          <div className="px-3 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Gestión de Cartera
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">
                {session?.user?.name || 'Asesor'}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {session?.user?.role || 'Agente Motor'}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="Cerrar sesión"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
