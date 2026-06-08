import React, { useState } from 'react';
import { API_BASE_URL } from '../apiConfig';

export default function GestionForm({ polizaId, estadoActual, onSuccess }) {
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
      const response = await fetch(`${API_BASE_URL}/api/polizas/${polizaId}/gestion`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nuevoEstado,
          notas: notas.trim()
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al guardar la gestión.');
      }

      setNotas('');
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="gestion-form">
      {error && <div className="alert-banner">{error}</div>}

      <div className="form-group">
        <label htmlFor="nuevoEstado" className="form-label">Estado de la Gestión</label>
        <select
          id="nuevoEstado"
          value={nuevoEstado}
          onChange={(e) => setNuevoEstado(e.target.value)}
          className="form-select"
          disabled={submitting}
        >
          <option value="PENDIENTE">PENDIENTE (Sin contactar)</option>
          <option value="EN_PROCESO">EN PROCESO (Llamado / En seguimiento)</option>
          <option value="NO_RENOVADA">NO RENOVADA (Cliente rechazó oferta)</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="notas" className="form-label">Bitácora / Notas de la llamada</label>
        <textarea
          id="notas"
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder="Escribe detalles de la llamada (ej. 'Quiere mantener la cobertura pero solicita descuento en la prima...')"
          className="form-textarea"
          rows="3"
          disabled={submitting}
          required
        ></textarea>
      </div>

      <button
        type="submit"
        className="btn btn-secondary w-full"
        style={{ marginTop: '0.5rem', marginBottom: '1rem' }}
        disabled={submitting}
      >
        {submitting ? 'Guardando...' : '💾 Guardar Notas de Gestión'}
      </button>
    </form>
  );
}
