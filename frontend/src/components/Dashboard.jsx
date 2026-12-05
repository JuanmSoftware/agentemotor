import { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Clock,
  Car,
  RefreshCw,
  Search,
  Eye,
  Pencil,
  Plus
} from 'lucide-react';
import { RegulatoryStatusBadge, GestionStatusBadge } from './StatusBadge';

export default function Dashboard({
  polizas,
  activeView = 'ALL',
  onViewPoliza,
  onEditPoliza,
  onRenewPoliza,
  onNewPolicy
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [gestionFilter, setGestionFilter] = useState('TODOS');

  // KPIs
  const kpis = useMemo(() => {
    const vigentes = polizas.filter((p) => p.estadoRegulatorio === 'VIGENTE').length;
    const proximas = polizas.filter(
      (p) => p.estadoRegulatorio === 'PROXIMA_A_VENCER' && p.estadoGestion !== 'RENOVADA'
    ).length;
    const totalVehiculos = polizas.length;
    const renovacionesPendientes = polizas.filter(
      (p) =>
        (p.estadoGestion === 'PENDIENTE' || p.estadoGestion === 'EN_PROCESO') &&
        p.estadoGestion !== 'RENOVADA'
    ).length;

    return { vigentes, proximas, totalVehiculos, renovacionesPendientes };
  }, [polizas]);

  // Combined filtering
  const polizasFiltradas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return polizas.filter((poliza) => {
      // Sidebar view filter
      if (activeView === 'EXPIRING') {
        if (
          poliza.estadoRegulatorio !== 'PROXIMA_A_VENCER' &&
          poliza.estadoRegulatorio !== 'VENCIDA_EN_GRACIA'
        ) {
          return false;
        }
      } else if (activeView === 'PENDING_RENEWAL') {
        if (poliza.estadoGestion === 'RENOVADA' || poliza.estadoGestion === 'NO_RENOVADA') {
          return false;
        }
      }

      // Status pill filter
      if (statusFilter === 'ACTIVE' && poliza.estadoRegulatorio !== 'VIGENTE') {
        return false;
      }
      if (statusFilter === 'EXPIRING' && poliza.estadoRegulatorio !== 'PROXIMA_A_VENCER') {
        return false;
      }
      if (
        statusFilter === 'EXPIRED' &&
        poliza.estadoRegulatorio !== 'VENCIDA_EN_GRACIA' &&
        poliza.estadoRegulatorio !== 'FUERA_VENTANA'
      ) {
        return false;
      }

      // Management status filter
      if (gestionFilter !== 'TODOS' && poliza.estadoGestion !== gestionFilter) {
        return false;
      }

      // Search query
      if (query) {
        const searchable = [
          poliza.numeroPoliza,
          poliza.placa,
          poliza.vehiculo,
          poliza.aseguradora,
          poliza.ramo,
          poliza.cliente?.nombre,
          poliza.cliente?.documentoIdentidad
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [polizas, activeView, statusFilter, gestionFilter, searchQuery]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value || 0);

  const canRenew = (poliza) =>
    poliza.estadoGestion !== 'RENOVADA' &&
    (poliza.estadoRegulatorio === 'VENCIDA_EN_GRACIA' ||
      poliza.estadoRegulatorio === 'PROXIMA_A_VENCER');

  const kpiCards = [
    {
      label: 'Pólizas Vigentes',
      value: kpis.vigentes,
      sub: 'Cobertura activa al día',
      icon: ShieldCheck,
      iconBg: 'bg-emerald-50 text-emerald-700'
    },
    {
      label: 'Próximas a Vencer',
      value: kpis.proximas,
      sub: 'Ventana prioritaria de retención',
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-700'
    },
    {
      label: 'Vehículos Asegurados',
      value: kpis.totalVehiculos,
      sub: 'Total en cartera activa',
      icon: Car,
      iconBg: 'bg-slate-100 text-[#0F1E36]'
    },
    {
      label: 'Renovaciones Pendientes',
      value: kpis.renovacionesPendientes,
      sub: 'En seguimiento comercial',
      icon: RefreshCw,
      iconBg: 'bg-blue-50 text-[#1E3A8A]'
    }
  ];

  const statusTabs = [
    { id: 'ALL', label: 'Todas' },
    { id: 'ACTIVE', label: 'Vigentes' },
    { id: 'EXPIRING', label: 'Próximas' },
    { id: 'EXPIRED', label: 'Vencidas' }
  ];

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                  {card.label}
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#111827] tabular-nums tracking-tight">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-[#6B7280]">{card.sub}</p>
              </div>
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por póliza, placa, vehículo, asegurado o aseguradora..."
              className="w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] focus:bg-white pl-9 pr-3.5 py-2 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A] transition-colors"
            />
          </div>

          {/* Filter Pills & Management Select */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-0.5">
              {statusTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-white text-[#111827] shadow-xs border border-[#E5E7EB]'
                      : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={gestionFilter}
              onChange={(e) => setGestionFilter(e.target.value)}
              aria-label="Filtrar por estado de gestión"
              className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            >
              <option value="TODOS">Gestión: Todos</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN_PROCESO">En Proceso</option>
              <option value="RENOVADA">Renovada</option>
              <option value="NO_RENOVADA">No Renovada</option>
            </select>

            <button
              type="button"
              onClick={onNewPolicy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-xs font-medium px-3.5 py-2 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Nueva Póliza
            </button>
          </div>
        </div>
      </div>

      {/* Policy Data Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E5E7EB] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#111827]">
            Registro de Pólizas Vehiculares
          </h2>
          <span className="text-xs text-[#6B7280] tabular-nums">
            {polizasFiltradas.length} de {polizas.length} pólizas
          </span>
        </div>

        {polizasFiltradas.length === 0 ? (
          <div className="py-14 px-6 text-center">
            <p className="text-sm font-medium text-[#111827]">
              No hay pólizas que coincidan con los filtros actuales
            </p>
            <p className="text-xs text-[#6B7280] mt-1">
              Ajusta los criterios de búsqueda o registra una nueva póliza vehicular.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Póliza / Aseguradora
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Vehículo &amp; Placa
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Asegurado
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Cobertura &amp; Prima
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Vencimiento
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500">
                    Estado
                  </th>
                  <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider text-gray-500 text-right">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {polizasFiltradas.map((poliza) => (
                  <tr
                    key={poliza.id}
                    onClick={() => onViewPoliza(poliza)}
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-mono text-xs font-semibold text-[#111827] tabular-nums">
                        {poliza.numeroPoliza}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-0.5">
                        {poliza.aseguradora}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2 py-0.5 rounded border border-gray-300 bg-gray-50 font-mono text-[11px] font-semibold text-[#111827] tracking-wide tabular-nums">
                          {poliza.placa || 'SIN PLACA'}
                        </span>
                      </div>
                      <div className="text-xs text-[#6B7280] mt-1 truncate max-w-[200px]">
                        {poliza.vehiculo || 'Vehículo asegurado'}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="text-sm font-medium text-[#111827]">
                        {poliza.cliente?.nombre}
                      </div>
                      <div className="text-xs text-[#6B7280] tabular-nums mt-0.5">
                        {poliza.cliente?.telefono}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="text-sm font-semibold text-[#111827] tabular-nums">
                        {formatCurrency(poliza.valorPrima)}
                      </div>
                      <div className="text-xs text-[#6B7280] mt-0.5">
                        {poliza.ramo}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-mono text-xs font-medium text-[#111827] tabular-nums">
                        {poliza.fechaFin}
                      </div>
                      <div className="text-[11px] text-[#6B7280] font-mono tabular-nums mt-0.5">
                        Inicio: {poliza.fechaInicio}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="flex flex-col items-start gap-1.5">
                        <RegulatoryStatusBadge poliza={poliza} />
                        <GestionStatusBadge estado={poliza.estadoGestion} />
                      </div>
                    </td>

                    <td
                      className="py-3.5 px-4 align-middle text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewPoliza(poliza)}
                          title="Ver detalle"
                          className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditPoliza(poliza)}
                          title="Editar póliza"
                          className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {canRenew(poliza) && (
                          <button
                            type="button"
                            onClick={() => onRenewPoliza(poliza)}
                            title="Renovar póliza"
                            className="p-1.5 rounded-lg text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
