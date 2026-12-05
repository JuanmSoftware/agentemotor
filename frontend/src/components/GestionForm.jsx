import { useState } from 'react';
import { Save } from 'lucide-react';
import { registrarGestion } from '../services/policyService';

export default function GestionForm({ polizaId, estadoActual, isDemoMode, onSuccess }) {
  const [nuevoEstado, setNuevoEstado] = useState(
    estadoActual !== 'RENOVADA' ? estadoActual : 'EN_PROCESO'
  );
  const [notas, setNotas] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notas.trim()) {
      setError('Por favor, ingresa notas detallando el resultado de la gestión.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await registrarGestion(
        polizaId,
        { nuevoEstado, notas: notas.trim() },
        isDemoMode
      );
      setNotas('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Error al guardar la gestión.');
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
        <label htmlFor="nuevoEstado" className="block text-xs font-medium text-[#111827] mb-1">
          Estado de la Gestión
        </label>
        <select
          id="nuevoEstado"
          value={nuevoEstado}
          onChange={(e) => setNuevoEstado(e.target.value)}
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
          disabled={submitting}
        >
          <option value="PENDIENTE">PENDIENTE (Sin contactar)</option>
          <option value="EN_PROCESO">EN PROCESO (Llamado / En seguimiento)</option>
          <option value="NO_RENOVADA">NO RENOVADA (Cliente rechazó oferta)</option>
        </select>
      </div>

      <div>
        <label htmlFor="notas" className="block text-xs font-medium text-[#111827] mb-1">
          Bitácora / Notas de la llamada
        </label>
        <textarea
          id="notas"
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder="Ej. Cliente solicita conservar cobertura Todo Riesgo y revisar opción de deducible..."
          className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
          rows="3"
          disabled={submitting}
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-[#111827] text-sm font-medium px-4 py-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Save className="w-4 h-4 text-[#6B7280]" />
        {submitting ? 'Guardando...' : 'Guardar Notas de Gestión'}
      </button>
    </form>
  );
}
