import React, { useState } from 'react';
import './Dashboard.css';

export default function Dashboard({ polizas, onGestionar }) {
  const [filtroGestion, setFiltroGestion] = useState('TODOS');
  const [filtroUrgencia, setFiltroUrgencia] = useState('TODOS');

  // Calcular métricas rápidas
  const totalPolizas = polizas.length;
  const enRiesgo = polizas.filter(p => 
    (p.estadoRegulatorio === 'VENCIDA_EN_GRACIA' || p.estadoRegulatorio === 'FUERA_VENTANA') && 
    (p.estadoGestion !== 'RENOVADA' && p.estadoGestion !== 'NO_RENOVADA')
  ).length;
  const proximas = polizas.filter(p => p.estadoRegulatorio === 'PROXIMA_A_VENCER' && p.estadoGestion !== 'RENOVADA').length;
  const renovadas = polizas.filter(p => p.estadoGestion === 'RENOVADA').length;

  // Filtrado de pólizas
  const polizasFiltradas = polizas.filter(poliza => {
    const cumpleGestion = filtroGestion === 'TODOS' || poliza.estadoGestion === filtroGestion;
    const cumpleUrgencia = filtroUrgencia === 'TODOS' || poliza.estadoRegulatorio === filtroUrgencia;
    return cumpleGestion && cumpleUrgencia;
  });

  // Helper para renderizar los semáforos regulatorios
  const renderSemaforo = (poliza) => {
    switch (poliza.estadoRegulatorio) {
      case 'FUERA_VENTANA':
        return (
          <span className="badge-semaforo semaforo-rojo">
            <span className="dot"></span>
            Fuera de ventana, cliente en riesgo
          </span>
        );
      case 'VENCIDA_EN_GRACIA':
        return (
          <span className="badge-semaforo semaforo-naranja">
            <span className="dot"></span>
            Vencida - quedan {poliza.diasRestantesGracia} días de gracia
          </span>
        );
      case 'PROXIMA_A_VENCER':
        // Calcular los días restantes para vencer
        const hoy = new Date();
        const fin = new Date(poliza.fechaFin);
        const diffTime = fin - hoy;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        const diasText = diffDays === 0 ? 'hoy' : diffDays === 1 ? 'mañana' : `en ${diffDays} días`;
        return (
          <span className="badge-semaforo semaforo-amarillo">
            <span className="dot"></span>
            Vence {diasText}
          </span>
        );
      case 'VIGENTE':
      default:
        return (
          <span className="badge-semaforo semaforo-verde">
            <span className="dot"></span>
            Vigente
          </span>
        );
    }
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

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="dashboard">
      
      {/* Tarjetas de Métricas */}
      <div className="metrics-grid">
        <div className="metric-card glass-effect">
          <div className="metric-header">
            <span>Cartera Total</span>
            <span className="metric-icon">📂</span>
          </div>
          <div className="metric-value">{totalPolizas}</div>
          <div className="metric-sub">Pólizas registradas</div>
        </div>
        
        <div className="metric-card glass-effect border-danger">
          <div className="metric-header">
            <span>En Riesgo Crítico</span>
            <span className="metric-icon rojo">🔴</span>
          </div>
          <div className="metric-value rojo">{enRiesgo}</div>
          <div className="metric-sub text-danger">Exclusividad en peligro</div>
        </div>

        <div className="metric-card glass-effect border-warning">
          <div className="metric-header">
            <span>Próximas a Vencer</span>
            <span className="metric-icon amarillo">🟡</span>
          </div>
          <div className="metric-value amarillo">{proximas}</div>
          <div className="metric-sub text-warning">Vencimiento en &lt; 7 días</div>
        </div>

        <div className="metric-card glass-effect border-success">
          <div className="metric-header">
            <span>Clientes Retenidos</span>
            <span className="metric-icon verde">🟢</span>
          </div>
          <div className="metric-value verde">{renovadas}</div>
          <div className="metric-sub text-success">Renovaciones efectivas</div>
        </div>
      </div>

      {/* Controles de Filtro */}
      <div className="filter-bar glass-effect">
        <div className="filter-group">
          <label>Estado de Gestión:</label>
          <div className="filter-buttons">
            {['TODOS', 'PENDIENTE', 'EN_PROCESO', 'RENOVADA', 'NO_RENOVADA'].map(opt => (
              <button
                key={opt}
                className={`filter-btn ${filtroGestion === opt ? 'active' : ''}`}
                onClick={() => setFiltroGestion(opt)}
              >
                {opt.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label>Urgencia Regulatoria:</label>
          <select 
            value={filtroUrgencia}
            onChange={(e) => setFiltroUrgencia(e.target.value)}
            className="filter-select"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="FUERA_VENTANA">🔴 Fuera de Ventana</option>
            <option value="VENCIDA_EN_GRACIA">🟠 Vencida en Gracia</option>
            <option value="PROXIMA_A_VENCER">🟡 Próxima a Vencer</option>
            <option value="VIGENTE">🟢 Vigente</option>
          </select>
        </div>
      </div>

      {/* Lista de Pólizas */}
      <div className="polizas-list-header">
        <h2>Listado de Pólizas Priorizado</h2>
        <span>Mostrando {polizasFiltradas.length} de {polizas.length} pólizas</span>
      </div>

      {polizasFiltradas.length === 0 ? (
        <div className="empty-state glass-effect">
          <p>No se encontraron pólizas con los filtros seleccionados.</p>
        </div>
      ) : (
        <div className="polizas-grid">
          {polizasFiltradas.map(poliza => (
            <div key={poliza.id} className={`poliza-card glass-effect ${poliza.prioridad === 'ALTA' ? 'card-prioridad-alta' : ''}`}>
              
              {/* Sección Cliente */}
              <div className="card-section client-info">
                <h3>{poliza.cliente.nombre}</h3>
                <a href={`tel:${poliza.cliente.telefono}`} className="client-phone">
                  📞 {poliza.cliente.telefono}
                </a>
                <span className="client-doc">Doc: {poliza.cliente.documentoIdentidad}</span>
              </div>

              {/* Sección Póliza */}
              <div className="card-section policy-details">
                <div className="policy-main">
                  <span className="policy-number">{poliza.numeroPoliza}</span>
                  <span className="policy-badge">{poliza.ramo}</span>
                </div>
                <span className="policy-company">{poliza.aseguradora}</span>
                <span className="policy-premium">{formatCurrency(poliza.valorPrima)}</span>
              </div>

              {/* Sección Fechas */}
              <div className="card-section policy-dates">
                <span className="date-label">Vence el:</span>
                <span className="date-value">{poliza.fechaFin}</span>
                <span className="date-sub">Inicio: {poliza.fechaInicio}</span>
              </div>

              {/* Sección Semáforo y Prioridad */}
              <div className="card-section status-section">
                {renderSemaforo(poliza)}
                <div className="status-sub">
                  <span className={`badge-gestion ${getGestionBadgeClass(poliza.estadoGestion)}`}>
                    {poliza.estadoGestion.replace('_', ' ')}
                  </span>
                  {poliza.prioridad === 'ALTA' && (
                    <span className="alert-priority-tag">Prioridad Alta</span>
                  )}
                </div>
              </div>

              {/* Acción */}
              <div className="card-action">
                <button 
                  className={`btn ${poliza.prioridad === 'ALTA' ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onGestionar(poliza)}
                >
                  Ver detalle / Gestionar
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
