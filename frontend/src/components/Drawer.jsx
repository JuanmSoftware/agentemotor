import { useState, useEffect, useCallback } from 'react';
import { X, Phone, Mail, RefreshCw, ArrowLeft, Pencil } from 'lucide-react';
import GestionForm from './GestionForm';
import RenovacionForm from './RenovacionForm';
import { fetchPolizaGestiones } from '../services/policyService';
import { RegulatoryStatusBadge, GestionStatusBadge } from './StatusBadge';

export default function Drawer({
  poliza,
  initialShowRenovar = false,
  isDemoMode,
  onClose,
  onRefresh,
  onEdit
}) {
  const [gestiones, setGestiones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showRenovar, setShowRenovar] = useState(initialShowRenovar);

  const cargarHistorial = useCallback(async () => {
    if (!poliza) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPolizaGestiones(poliza.id, isDemoMode);
      setGestiones(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [poliza, isDemoMode]);

  useEffect(() => {
    if (!poliza) return;
    let cancelled = false;
    fetchPolizaGestiones(poliza.id, isDemoMode)
      .then((data) => {
        if (!cancelled) {
          setGestiones(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [poliza, isDemoMode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!poliza) return null;

  const esRenovable =
    poliza.estadoGestion !== 'RENOVADA' &&
    (poliza.estadoRegulatorio === 'VENCIDA_EN_GRACIA' ||
      poliza.estadoRegulatorio === 'PROXIMA_A_VENCER');

  const formatCurrency = (value) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value || 0);

  const formatDateTime = (dateString) => {
    const d = new Date(dateString);
    return d.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-gray-900/35 flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-white h-full border-l border-[#E5E7EB] flex flex-col shadow-xs"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-white">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-semibold text-[#111827]">
                Detalle de Póliza
              </h2>
              <span className="font-mono text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-[#111827] border border-[#E5E7EB] tabular-nums">
                {poliza.numeroPoliza}
              </span>
            </div>
            <p className="text-xs text-[#6B7280] mt-0.5">
              {poliza.vehiculo || 'Vehículo'} · Placa{' '}
              <span className="font-mono font-medium text-[#111827]">
                {poliza.placa || 'N/A'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(poliza)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-gray-50 px-2.5 py-1.5 text-xs font-medium text-[#111827] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-[#6B7280]" />
                Editar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel"
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#F9FAFB]">
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          {/* Client Info */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
              Datos del Asegurado
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
              <div>
                <div className="text-xs text-[#6B7280]">Nombre completo</div>
                <div className="font-medium text-[#111827] mt-0.5">
                  {poliza.cliente?.nombre}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Documento</div>
                <div className="font-mono text-xs font-medium text-[#111827] mt-1 tabular-nums">
                  {poliza.cliente?.documentoIdentidad}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Teléfono</div>
                <a
                  href={`tel:${poliza.cliente?.telefono}`}
                  className="inline-flex items-center gap-1.5 font-medium text-[#1E3A8A] hover:underline mt-0.5 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {poliza.cliente?.telefono}
                </a>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Correo electrónico</div>
                <div className="inline-flex items-center gap-1.5 text-[#111827] mt-0.5 text-xs">
                  <Mail className="w-3.5 h-3.5 text-[#6B7280]" />
                  {poliza.cliente?.email || 'No registrado'}
                </div>
              </div>
            </div>
          </div>

          {/* Policy Info */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
              Información de Cobertura
            </h3>
            <div className="grid grid-cols-2 gap-3.5 text-sm">
              <div>
                <div className="text-xs text-[#6B7280]">Aseguradora</div>
                <div className="font-medium text-[#111827] mt-0.5">
                  {poliza.aseguradora}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Prima Anual</div>
                <div className="font-semibold text-[#111827] tabular-nums mt-0.5">
                  {formatCurrency(poliza.valorPrima)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Vigencia Inicio</div>
                <div className="font-mono text-xs text-[#111827] tabular-nums mt-1">
                  {poliza.fechaInicio}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Vigencia Fin</div>
                <div className="font-mono text-xs font-medium text-[#111827] tabular-nums mt-1">
                  {poliza.fechaFin}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6B7280]">Regulatorio:</span>
                <RegulatoryStatusBadge poliza={poliza} />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6B7280]">Gestión:</span>
                <GestionStatusBadge estado={poliza.estadoGestion} />
              </div>
            </div>
          </div>

          {/* Operational Forms */}
          {poliza.estadoGestion !== 'RENOVADA' && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-xs">
              {!showRenovar ? (
                <>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
                    Registrar Gestión Comercial
                  </h3>
                  <GestionForm
                    polizaId={poliza.id}
                    estadoActual={poliza.estadoGestion}
                    isDemoMode={isDemoMode}
                    onSuccess={() => {
                      cargarHistorial();
                      onRefresh();
                    }}
                  />

                  {esRenovable && (
                    <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
                      <p className="text-xs text-[#6B7280] mb-2.5">
                        ¿El asegurado aprobó la cotización de renovación?
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowRenovar(true)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-medium px-4 py-2.5 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" />
                        Proceder a Renovar Póliza
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                      Emitir Renovación Anual
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowRenovar(false)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Volver a notas
                    </button>
                  </div>
                  <RenovacionForm
                    key={poliza.id}
                    poliza={poliza}
                    isDemoMode={isDemoMode}
                    onSuccess={() => {
                      onRefresh();
                      onClose();
                    }}
                    onCancel={() => setShowRenovar(false)}
                  />
                </div>
              )}
            </div>
          )}

          {/* Activity Timeline */}
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 shadow-xs">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
              Historial de Gestiones
            </h3>
            {loading ? (
              <p className="text-xs text-[#6B7280]">Cargando bitácora...</p>
            ) : gestiones.length === 0 ? (
              <p className="text-xs text-[#6B7280]">
                No hay gestiones registradas para esta póliza.
              </p>
            ) : (
              <div className="space-y-3">
                {gestiones.map((gest, index) => (
                  <div
                    key={gest.id || index}
                    className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-mono text-[#6B7280] tabular-nums">
                        {formatDateTime(gest.fechaRegistro)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {gest.estadoAnterior && (
                          <>
                            <GestionStatusBadge estado={gest.estadoAnterior} />
                            <span className="text-xs text-[#6B7280]">→</span>
                          </>
                        )}
                        <GestionStatusBadge estado={gest.estadoNuevo} />
                      </div>
                    </div>
                    <p className="text-xs text-[#111827] leading-relaxed">
                      {gest.notas}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
