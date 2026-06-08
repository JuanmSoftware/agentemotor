import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../apiConfig';

export default function RenovacionForm({ poliza, onSuccess, onCancel }) {
  // Sugerir fecha de inicio: día posterior al fin de la póliza anterior
  const sugerirFechaInicio = () => {
    if (!poliza || !poliza.fechaFin) return '';
    try {
      const finOriginal = new Date(poliza.fechaFin + 'T00:00:00'); // Evitar desajustes de zona horaria local
      finOriginal.setDate(finOriginal.getDate() + 1);
      return finOriginal.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  };

  // Sugerir fecha de fin: un año después de la fecha de inicio
  const sugerirFechaFin = (inicioStr) => {
    if (!inicioStr) return '';
    try {
      const inicio = new Date(inicioStr + 'T00:00:00');
      inicio.setFullYear(inicio.getFullYear() + 1);
      inicio.setDate(inicio.getDate() - 1); // ciclo anual tradicional
      return inicio.toISOString().split('T')[0];
    } catch (e) {
      return '';
    }
  };

  const [numeroPoliza, setNumeroPoliza] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [valorPrima, setValorPrima] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Precargar sugerencias
  useEffect(() => {
    if (poliza) {
      const inicioSugerido = sugerirFechaInicio();
      setNumeroPoliza(poliza.numeroPoliza ? `${poliza.numeroPoliza}-REN` : '');
      setFechaInicio(inicioSugerido);
      setFechaFin(sugerirFechaFin(inicioSugerido));
      setValorPrima(poliza.valorPrima || '');
    }
  }, [poliza]);

  // Actualizar fecha fin si el usuario cambia el inicio para mantener coherencia de 1 año
  const handleFechaInicioChange = (e) => {
    const nuevoInicio = e.target.value;
    setFechaInicio(nuevoInicio);
    setFechaFin(sugerirFechaFin(nuevoInicio));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validaciones básicas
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
      const response = await fetch(`${API_BASE_URL}/api/polizas/${poliza.id}/renovar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          numeroPoliza: numeroPoliza.trim(),
          fechaInicio,
          fechaFin,
          valorPrima: parseFloat(valorPrima)
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Error al procesar la renovación.');
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="renovacion-form">
      {error && <div className="alert-banner">{error}</div>}

      <div className="form-group">
        <label htmlFor="numPoliza" className="form-label">Nuevo Número de Póliza</label>
        <input
          id="numPoliza"
          type="text"
          value={numeroPoliza}
          onChange={(e) => setNumeroPoliza(e.target.value)}
          placeholder="Ej: AUT-10023-R26"
          className="form-input"
          disabled={submitting}
          required
        />
      </div>

      <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div>
          <label htmlFor="fechaIni" className="form-label">Fecha Inicio</label>
          <input
            id="fechaIni"
            type="date"
            value={fechaInicio}
            onChange={handleFechaInicioChange}
            className="form-input"
            disabled={submitting}
            required
          />
        </div>
        <div>
          <label htmlFor="fechaF" className="form-label">Fecha Fin (1 año)</label>
          <input
            id="fechaF"
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="form-input"
            disabled={submitting}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="prima" className="form-label">Valor de la Prima (COP)</label>
        <input
          id="prima"
          type="number"
          value={valorPrima}
          onChange={(e) => setValorPrima(e.target.value)}
          placeholder="Ej: 1950000"
          className="form-input"
          min="1"
          disabled={submitting}
          required
        />
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem' }}>
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-secondary w-full"
          disabled={submitting}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="btn btn-primary w-full"
          disabled={submitting}
        >
          {submitting ? 'Renovando...' : '⚡ Confirmar Renovación'}
        </button>
      </div>
    </form>
  );
}
