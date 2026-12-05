import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { renovarPoliza } from '../services/policyService';

export default function RenovacionForm({ poliza, isDemoMode, onSuccess, onCancel }) {
  const sugerirFechaInicio = () => {
    if (!poliza || !poliza.fechaFin) return '';
    try {
      const finOriginal = new Date(`${poliza.fechaFin}T00:00:00`);
      finOriginal.setDate(finOriginal.getDate() + 1);
      return finOriginal.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const sugerirFechaFin = (inicioStr) => {
    if (!inicioStr) return '';
    try {
      const inicio = new Date(`${inicioStr}T00:00:00`);
      inicio.setFullYear(inicio.getFullYear() + 1);
      inicio.setDate(inicio.getDate() - 1);
      return inicio.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  const inicioSugerido = sugerirFechaInicio();
  const [numeroPoliza, setNumeroPoliza] = useState(
    poliza?.numeroPoliza ? `${poliza.numeroPoliza}-REN` : ''
  );
  const [fechaInicio, setFechaInicio] = useState(inicioSugerido);
  const [fechaFin, setFechaFin] = useState(sugerirFechaFin(inicioSugerido));
  const [valorPrima, setValorPrima] = useState(poliza?.valorPrima || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleFechaInicioChange = (e) => {
    const nuevoInicio = e.target.value;
    setFechaInicio(nuevoInicio);
    setFechaFin(sugerirFechaFin(nuevoInicio));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!numeroPoliza.trim()) {
      setError('Por favor, ingresa el nuevo número de póliza.');
      return;
    }
    if (!fechaInicio || !fechaFin) {
      setError('Las fechas de vigencia son requeridas.');
      return;
    }
    if (new Date(fechaInicio) >= new Date(fechaFin)) {
      setError('La fecha de fin debe ser posterior a la fecha de inicio.');
      return;
    }
    if (!valorPrima || parseFloat(valorPrima) <= 0) {
      setError('El valor de la prima debe ser mayor a cero.');
      return;
    }

    setSubmitting(true);

    try {
      await renovarPoliza(
        poliza.id,
        {
          numeroPoliza: numeroPoliza.trim(),
          fechaInicio,
          fechaFin,
          valorPrima: parseFloat(valorPrima)
        },
        isDemoMode
      );

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Error al procesar la renovación.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="numPoliza" className="block text-xs font-medium text-[#111827] mb-1">
          Nuevo Número de Póliza
        </label>
        <input
          id="numPoliza"
          type="text"
          value={numeroPoliza}
          onChange={(e) => setNumeroPoliza(e.target.value)}
          placeholder="Ej: POL-2026-8410-REN"
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 font-mono text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
          disabled={submitting}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="fechaIni" className="block text-xs font-medium text-[#111827] mb-1">
            Fecha Inicio
          </label>
          <input
            id="fechaIni"
            type="date"
            value={fechaInicio}
            onChange={handleFechaInicioChange}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 font-mono text-sm text-[#111827] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            disabled={submitting}
            required
          />
        </div>
        <div>
          <label htmlFor="fechaF" className="block text-xs font-medium text-[#111827] mb-1">
            Fecha Fin (1 año)
          </label>
          <input
            id="fechaF"
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 font-mono text-sm text-[#111827] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
            disabled={submitting}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="prima" className="block text-xs font-medium text-[#111827] mb-1">
          Valor de la Prima (COP)
        </label>
        <input
          id="prima"
          type="number"
          value={valorPrima}
          onChange={(e) => setValorPrima(e.target.value)}
          placeholder="Ej: 2850000"
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 font-mono text-sm text-[#111827] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
          min="1"
          disabled={submitting}
          required
        />
      </div>

      <div className="flex gap-2.5 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-[#111827] text-sm font-medium px-3.5 py-2 transition-colors cursor-pointer"
          disabled={submitting}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-medium px-3.5 py-2 transition-colors disabled:opacity-60 cursor-pointer"
          disabled={submitting}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {submitting ? 'Renovando...' : 'Confirmar Renovación'}
        </button>
      </div>
    </form>
  );
}
