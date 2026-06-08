import React, { useState, useEffect } from 'react';
import GestionForm from './GestionForm';
import RenovacionForm from './RenovacionForm';
import { API_BASE_URL } from '../apiConfig';
import './Drawer.css';

export default function Drawer({ poliza, onClose, onRefresh }) {
  const [gestiones, setGestiones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showRenovar, setShowRenovar] = useState(false);

  // Cargar historial de gestiones de la póliza
  const cargarHistorial = async () => {
    if (!poliza) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/polizas/${poliza.id}/gestiones`);
      if (!response.ok) {
        throw new Error('No se pudo cargar el historial de gestiones.');
      }
      const data = await response.json();
      setGestiones(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarHistorial();
    setShowRenovar(false); // Resetear subformulario al abrir otra póliza
  }, [poliza]);

  if (!poliza) return null;

  // Manejar el cierre con la tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Permitir la renovación si cumple la condición regulatoria colombiana
  const esRenovable = poliza.estadoRegulatorio === 'VENCIDA_EN_GRACIA' || 
                      poliza.estadoRegulatorio === 'PROXIMA_A_VENCER';

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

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

  const getGestionBadgeClass = (estado) => {
    switch (estado) {
      case 'PENDIENTE': return 'gestion-pendiente';
      case 'EN_PROCESO': return 'gestion-proceso';
      case 'RENOVADA': return 'gestion-renovada';
      case 'NO_RENOVADA': return 'gestion-rechazada';
      default: return '';
    }
  };

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer-content" onClick={(e) => e.stopPropagation()}>
        
        {/* Encabezado del Drawer */}
        <div className="drawer-header">
          <div>
            <h2>Gestión de Póliza</h2>
            <span className="policy-label-large">{poliza.numeroPoliza} - {poliza.ramo}</span>
          </div>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {/* Cuerpo del Drawer */}
        <div className="drawer-body">
          {error && <div className="alert-banner">{error}</div>}

          {/* Información del Cliente */}
          <div className="detail-section glass-card">
            <h3>Datos del Cliente</h3>
            <div className="info-grid">
              <div>
                <span className="info-label">Nombre</span>
                <span className="info-value">{poliza.cliente.nombre}</span>
              </div>
              <div>
                <span className="info-label">Documento</span>
                <span className="info-value">{poliza.cliente.documentoIdentidad}</span>
              </div>
              <div>
                <span className="info-label">Teléfono</span>
                <a href={`tel:${poliza.cliente.telefono}`} className="info-value tel-link">
                  📞 {poliza.cliente.telefono}
                </a>
              </div>
              <div>
                <span className="info-label">Email</span>
                <span className="info-value">{poliza.cliente.email || 'No registrado'}</span>
              </div>
            </div>
          </div>

          {/* Información de la Póliza */}
          <div className="detail-section glass-card">
            <h3>Detalle de la Póliza</h3>
            <div className="info-grid">
              <div>
                <span className="info-label">Aseguradora</span>
                <span className="info-value">{poliza.aseguradora}</span>
              </div>
              <div>
                <span className="info-label">Prima Anual</span>
                <span className="info-value highlight-text">{formatCurrency(poliza.valorPrima)}</span>
              </div>
              <div>
                <span className="info-label">Vigencia Inicio</span>
                <span className="info-value">{poliza.fechaInicio}</span>
              </div>
              <div>
                <span className="info-label">Vigencia Fin</span>
                <span className="info-value">{poliza.fechaFin}</span>
              </div>
            </div>
            
            <div className="status-container-drawer">
              <div>
                <span className="info-label">Estado de Gestión</span>
                <span className={`badge-gestion ${getGestionBadgeClass(poliza.estadoGestion)}`}>
                  {poliza.estadoGestion.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="info-label">Estado Regulatorio</span>
                <span className={`badge-regulatorio-large semaforo-${poliza.estadoRegulatorio.toLowerCase()}`}>
                  {poliza.estadoRegulatorio.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Formularios Operativos */}
          {poliza.estadoGestion !== 'RENOVADA' && (
            <div className="detail-section glass-card border-active">
              <h3>Registrar Gestión Diaria</h3>
              
              {!showRenovar ? (
                <>
                  <GestionForm 
                    polizaId={poliza.id} 
                    estadoActual={poliza.estadoGestion}
                    onSuccess={() => {
                      cargarHistorial();
                      onRefresh();
                    }} 
                  />

                  {esRenovable && (
                    <div className="renovacion-cta">
                      <p>¿El cliente aceptó la oferta y desea renovar?</p>
                      <button 
                        className="btn btn-primary w-full"
                        onClick={() => setShowRenovar(true)}
                      >
                        ⚡ Proceder a Renovar Póliza
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="renovacion-form-container">
                  <div className="sub-header">
                    <h4>Nueva Póliza de Renovación</h4>
                    <button className="text-btn" onClick={() => setShowRenovar(false)}>
                      ← Volver a notas
                    </button>
                  </div>
                  <RenovacionForm 
                    poliza={poliza}
                    onSuccess={() => {
                      onRefresh();
                      onClose(); // Cerrar el panel al renovar con éxito
                    }}
                    onCancel={() => setShowRenovar(false)}
                  />
                </div>
              )}
            </div>
          )}

          {/* Historial de Gestiones */}
          <div className="detail-section">
            <h3>Historial de Gestiones</h3>
            {loading ? (
              <div className="spinner-small">Cargando bitácora...</div>
            ) : gestiones.length === 0 ? (
              <p className="no-history-text">No hay gestiones registradas para esta póliza.</p>
            ) : (
              <div className="timeline">
                {gestiones.map((gest, index) => (
                  <div key={gest.id || index} className="timeline-item">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content glass-card">
                      <div className="timeline-header">
                        <span className="timeline-date">{formatDateTime(gest.fechaRegistro)}</span>
                        <div className="timeline-badges">
                          {gest.estadoAnterior && (
                            <span className={`badge-gestion mini ${getGestionBadgeClass(gest.estadoAnterior)}`}>
                              {gest.estadoAnterior.replace('_', ' ')}
                            </span>
                          )}
                          <span className="arrow-sep">➔</span>
                          <span className={`badge-gestion mini ${getGestionBadgeClass(gest.estadoNuevo)}`}>
                            {gest.estadoNuevo.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <p className="timeline-notes">{gest.notas}</p>
                    </div>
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
