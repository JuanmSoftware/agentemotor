import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Drawer from './components/Drawer';
import { API_BASE_URL } from './apiConfig';
import './App.css';

export default function App() {
  const [polizas, setPolizas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPoliza, setSelectedPoliza] = useState(null);

  // Cargar pólizas del dashboard
  const cargarPolizas = async (mostrarSpinner = true) => {
    if (mostrarSpinner) setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/api/polizas/dashboard`);
      if (!response.ok) {
        throw new Error('No se pudo conectar con el servidor. Verifica que el backend esté encendido.');
      }
      const data = await response.json();
      setPolizas(data);
      
      // Si hay una póliza abierta en el Drawer, actualizar su información local
      if (selectedPoliza) {
        const polizaActualizada = data.find(p => p.id === selectedPoliza.id);
        if (polizaActualizada) {
          setSelectedPoliza(polizaActualizada);
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      if (mostrarSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    cargarPolizas();
  }, []);

  const handleGestionar = (poliza) => {
    setSelectedPoliza(poliza);
  };

  const handleCloseDrawer = () => {
    setSelectedPoliza(null);
  };

  const refrescarDashboard = () => {
    // Refrescar en segundo plano para no interrumpir con un spinner molesto
    cargarPolizas(false);
  };

  return (
    <div className="app-container">
      
      {/* Encabezado */}
      <header className="app-header">
        <div className="logo-section">
          <div className="logo-icon">AM</div>
          <div className="app-title-container">
            <h1>Agentemotor</h1>
            <p>Portal de Gestión y Retención de Clientes</p>
          </div>
        </div>
        
        <button 
          onClick={() => cargarPolizas(true)} 
          className="btn btn-secondary"
          disabled={loading}
        >
          🔄 {loading ? 'Cargando...' : 'Sincronizar Dashboard'}
        </button>
      </header>

      {/* Banner de error global */}
      {error && (
        <div className="alert-banner">
          <div>
            <strong>⚠️ Error de Conexión:</strong> {error}
          </div>
          <button onClick={() => cargarPolizas(true)}>Reintentar</button>
        </div>
      )}

      {/* Spinner principal */}
      {loading && polizas.length === 0 ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Conectando con la base de datos de SQLite...</p>
        </div>
      ) : (
        /* Dashboard principal */
        <Dashboard 
          polizas={polizas} 
          onGestionar={handleGestionar} 
        />
      )}

      {/* Panel Lateral Drawer */}
      {selectedPoliza && (
        <Drawer 
          poliza={selectedPoliza} 
          onClose={handleCloseDrawer} 
          onRefresh={refrescarDashboard} 
        />
      )}

    </div>
  );
}
