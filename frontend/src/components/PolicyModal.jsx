import { useState } from 'react';
import { X } from 'lucide-react';
import { savePolizaRecord } from '../services/policyService';

const ASEGURADORAS = [
  'SURA',
  'Seguros Bolívar',
  'Allianz',
  'AXA Colpatria',
  'Mapfre',
  'Liberty Seguros',
  'HDI Seguros'
];

const RAMOS = ['Todo Riesgo', 'Pérdida Total', 'Responsabilidad Civil'];

export default function PolicyModal({ poliza, isDemoMode, onClose, onSaved }) {
  const isEditing = Boolean(poliza?.id);
  const todayStr = new Date().toISOString().split('T')[0];
  const nextYearStr = (() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().split('T')[0];
  })();

  const [form, setForm] = useState(() => ({
    numeroPoliza: poliza?.numeroPoliza || '',
    placa: poliza?.placa || '',
    vehiculo: poliza?.vehiculo || '',
    aseguradora: poliza?.aseguradora || 'SURA',
    ramo: poliza?.ramo || 'Todo Riesgo',
    valorPrima: poliza?.valorPrima || '',
    fechaInicio: poliza?.fechaInicio || todayStr,
    fechaFin: poliza?.fechaFin || nextYearStr,
    nombreCliente: poliza?.cliente?.nombre || '',
    documentoIdentidad: poliza?.cliente?.documentoIdentidad || '',
    telefono: poliza?.cliente?.telefono || '',
    email: poliza?.cliente?.email || ''
  }));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!form.numeroPoliza.trim() || !form.placa.trim() || !form.nombreCliente.trim()) {
      setError('Número de póliza, placa del vehículo y nombre del asegurado son obligatorios.');
      return;
    }

    setSubmitting(true);
    try {
      await savePolizaRecord(
        {
          ...(isEditing ? { id: poliza.id, estadoGestion: poliza.estadoGestion } : {}),
          numeroPoliza: form.numeroPoliza.trim().toUpperCase(),
          placa: form.placa.trim().toUpperCase(),
          vehiculo: form.vehiculo.trim() || 'Vehículo Particular',
          aseguradora: form.aseguradora,
          ramo: form.ramo,
          valorPrima: parseFloat(form.valorPrima) || 0,
          fechaInicio: form.fechaInicio,
          fechaFin: form.fechaFin,
          cliente: {
            nombre: form.nombreCliente.trim(),
            documentoIdentidad: form.documentoIdentidad.trim(),
            telefono: form.telefono.trim(),
            email: form.email.trim()
          }
        },
        isDemoMode
      );
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'No se pudo guardar la póliza.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-gray-900/40 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white border border-[#E5E7EB] rounded-xl shadow-xs overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#111827]">
              {isEditing ? 'Editar Póliza Vehicular' : 'Registrar Nueva Póliza'}
            </h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Completa los datos de la póliza, vehículo y asegurado.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Número de Póliza
              </label>
              <input
                type="text"
                value={form.numeroPoliza}
                onChange={(e) => handleChange('numeroPoliza', e.target.value)}
                placeholder="POL-2026-9901"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Placa del Vehículo
              </label>
              <input
                type="text"
                value={form.placa}
                onChange={(e) => handleChange('placa', e.target.value)}
                placeholder="ABC-123"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm uppercase text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Vehículo (Marca / Modelo)
              </label>
              <input
                type="text"
                value={form.vehiculo}
                onChange={(e) => handleChange('vehiculo', e.target.value)}
                placeholder="Mazda CX-30 2024"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Aseguradora
              </label>
              <select
                value={form.aseguradora}
                onChange={(e) => handleChange('aseguradora', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
              >
                {ASEGURADORAS.map((a) => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Tipo de Cobertura
              </label>
              <select
                value={form.ramo}
                onChange={(e) => handleChange('ramo', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
              >
                {RAMOS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Prima Anual (COP)
              </label>
              <input
                type="number"
                min="1"
                value={form.valorPrima}
                onChange={(e) => handleChange('valorPrima', e.target.value)}
                placeholder="2850000"
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm tabular-nums text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Vigencia Inicio
              </label>
              <input
                type="date"
                value={form.fechaInicio}
                onChange={(e) => handleChange('fechaInicio', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm tabular-nums text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#111827] mb-1">
                Vigencia Fin
              </label>
              <input
                type="date"
                value={form.fechaFin}
                onChange={(e) => handleChange('fechaFin', e.target.value)}
                className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm tabular-nums text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                required
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB]">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-3">
              Titular de la Póliza
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  value={form.nombreCliente}
                  onChange={(e) => handleChange('nombreCliente', e.target.value)}
                  placeholder="Nombre del asegurado"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1">
                  Documento de Identidad
                </label>
                <input
                  type="text"
                  value={form.documentoIdentidad}
                  onChange={(e) => handleChange('documentoIdentidad', e.target.value)}
                  placeholder="1.037.642.190"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 font-mono text-sm tabular-nums text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1">
                  Teléfono
                </label>
                <input
                  type="text"
                  value={form.telefono}
                  onChange={(e) => handleChange('telefono', e.target.value)}
                  placeholder="+57 310 000 0000"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm tabular-nums text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111827] mb-1">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="cliente@correo.co"
                  className="w-full rounded-lg border border-[#E5E7EB] px-3 py-2 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E7EB] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-[#111827] text-sm font-medium px-4 py-2 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-medium px-4 py-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Crear Póliza'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
