import { API_BASE_URL } from '../apiConfig';
import {
  computeRegulatoryStatus,
  createInitialDemoGestiones,
  createInitialDemoPolicies
} from '../data/demoData';

const DEMO_POLICIES_KEY = 'agentemotor_demo_policies_v1';
const DEMO_GESTIONES_KEY = 'agentemotor_demo_gestiones_v1';
const SESSION_KEY = 'agentemotor_session_v1';

const safeStorageGet = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const safeStorageSet = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode issues
  }
};

export const getStoredSession = () => safeStorageGet(SESSION_KEY);

export const saveSession = (session) => {
  safeStorageSet(SESSION_KEY, session);
};

export const clearSession = () => {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
};

const getDemoPolicies = () => {
  const existing = safeStorageGet(DEMO_POLICIES_KEY);
  if (Array.isArray(existing) && existing.length > 0) {
    return existing;
  }
  const initial = createInitialDemoPolicies();
  safeStorageSet(DEMO_POLICIES_KEY, initial);
  return initial;
};

const saveDemoPolicies = (policies) => {
  safeStorageSet(DEMO_POLICIES_KEY, policies);
};

const getDemoGestionesMap = () => {
  const existing = safeStorageGet(DEMO_GESTIONES_KEY);
  if (existing && typeof existing === 'object') {
    return existing;
  }
  const initial = createInitialDemoGestiones();
  safeStorageSet(DEMO_GESTIONES_KEY, initial);
  return initial;
};

const saveDemoGestionesMap = (map) => {
  safeStorageSet(DEMO_GESTIONES_KEY, map);
};

export const resetDemoData = () => {
  const policies = createInitialDemoPolicies();
  const gestiones = createInitialDemoGestiones();
  saveDemoPolicies(policies);
  saveDemoGestionesMap(gestiones);
  return policies;
};

/**
 * Primary login path: checks backend availability/auth, or falls back to Demo Mode
 * seamlessly if the backend is unreachable or returns a network/CORS error.
 */
export const authenticateUser = async ({ email }) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const response = await fetch(`${API_BASE_URL}/api/polizas/dashboard`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Backend unavailable');
    }

    const session = {
      authenticated: true,
      mode: 'live',
      user: {
        name: email ? email.split('@')[0] : 'Agente',
        email: email || 'agente@agentemotor.co',
        role: 'Asesor de Renovaciones'
      }
    };
    saveSession(session);
    return session;
  } catch {
    // Seamless offline fallback to Demo Mode without throwing errors
    const session = {
      authenticated: true,
      mode: 'demo',
      fallbackReason: 'backend-offline',
      user: {
        name: email ? email.split('@')[0] : 'Camila Vargas',
        email: email || 'demo@agentemotor.co',
        role: 'Asesor Senior · Demo'
      }
    };
    saveSession(session);
    getDemoPolicies();
    getDemoGestionesMap();
    return session;
  }
};

export const enterDemoSession = () => {
  const session = {
    authenticated: true,
    mode: 'demo',
    user: {
      name: 'Camila Vargas',
      email: 'demo@agentemotor.co',
      role: 'Asesor Senior · Demo'
    }
  };
  saveSession(session);
  getDemoPolicies();
  getDemoGestionesMap();
  return session;
};

/**
 * Fetch policies from Spring Boot backend; automatically falls back to Demo Mode
 * if a network/CORS/backend error occurs.
 */
export const fetchPolizasDashboard = async (isDemoMode) => {
  if (isDemoMode) {
    return { data: getDemoPolicies(), switchedToDemo: false };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/polizas/dashboard`);
    if (!response.ok) {
      throw new Error('No se pudo conectar con el servidor.');
    }
    const data = await response.json();
    return { data, switchedToDemo: false };
  } catch {
    const demoSession = enterDemoSession();
    saveSession(demoSession);
    return { data: getDemoPolicies(), switchedToDemo: true };
  }
};

export const fetchPolizaGestiones = async (polizaId, isDemoMode) => {
  if (isDemoMode) {
    const map = getDemoGestionesMap();
    return map[polizaId] || [];
  }

  const response = await fetch(`${API_BASE_URL}/api/polizas/${polizaId}/gestiones`);
  if (!response.ok) {
    throw new Error('No se pudo cargar el historial de gestiones.');
  }
  return response.json();
};

export const registrarGestion = async (polizaId, { nuevoEstado, notas }, isDemoMode) => {
  if (isDemoMode) {
    const policies = getDemoPolicies();
    const map = getDemoGestionesMap();
    const target = policies.find((p) => p.id === polizaId);
    const estadoAnterior = target ? target.estadoGestion : null;

    const updatedPolicies = policies.map((p) =>
      p.id === polizaId ? { ...p, estadoGestion: nuevoEstado } : p
    );
    saveDemoPolicies(updatedPolicies);

    const history = map[polizaId] || [];
    const newEntry = {
      id: Date.now(),
      fechaRegistro: new Date().toISOString(),
      estadoAnterior,
      estadoNuevo: nuevoEstado,
      notas
    };
    map[polizaId] = [newEntry, ...history];
    saveDemoGestionesMap(map);
    return newEntry;
  }

  const response = await fetch(`${API_BASE_URL}/api/polizas/${polizaId}/gestion`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nuevoEstado, notas })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Error al guardar la gestión.');
  }
  return response.json().catch(() => ({}));
};

export const renovarPoliza = async (
  polizaId,
  { numeroPoliza, fechaInicio, fechaFin, valorPrima },
  isDemoMode
) => {
  if (isDemoMode) {
    const policies = getDemoPolicies();
    const map = getDemoGestionesMap();
    const target = policies.find((p) => p.id === polizaId);
    const estadoAnterior = target ? target.estadoGestion : 'PENDIENTE';
    const regStatus = computeRegulatoryStatus(fechaFin);

    const updatedPolicies = policies.map((p) =>
      p.id === polizaId
        ? {
            ...p,
            numeroPoliza,
            fechaInicio,
            fechaFin,
            valorPrima,
            estadoGestion: 'RENOVADA',
            ...regStatus
          }
        : p
    );
    saveDemoPolicies(updatedPolicies);

    const history = map[polizaId] || [];
    map[polizaId] = [
      {
        id: Date.now(),
        fechaRegistro: new Date().toISOString(),
        estadoAnterior,
        estadoNuevo: 'RENOVADA',
        notas: `Póliza renovada con número ${numeroPoliza}. Vigencia: ${fechaInicio} a ${fechaFin}.`
      },
      ...history
    ];
    saveDemoGestionesMap(map);
    return { ok: true };
  }

  const response = await fetch(`${API_BASE_URL}/api/polizas/${polizaId}/renovar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ numeroPoliza, fechaInicio, fechaFin, valorPrima })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Error al procesar la renovación.');
  }
  return response.json().catch(() => ({}));
};

export const savePolizaRecord = async (polizaData, isDemoMode) => {
  const regStatus = computeRegulatoryStatus(polizaData.fechaFin);

  if (isDemoMode) {
    const policies = getDemoPolicies();
    if (polizaData.id) {
      const updated = policies.map((p) =>
        p.id === polizaData.id
          ? {
              ...p,
              ...polizaData,
              ...regStatus,
              cliente: { ...p.cliente, ...polizaData.cliente }
            }
          : p
      );
      saveDemoPolicies(updated);
      return updated.find((p) => p.id === polizaData.id);
    }

    const newPolicy = {
      ...polizaData,
      id: Date.now(),
      estadoGestion: polizaData.estadoGestion || 'PENDIENTE',
      ...regStatus
    };
    const updated = [newPolicy, ...policies];
    saveDemoPolicies(updated);
    return newPolicy;
  }

  // Primary backend path when available
  const endpoint = polizaData.id
    ? `${API_BASE_URL}/api/polizas/${polizaData.id}`
    : `${API_BASE_URL}/api/polizas`;
  const method = polizaData.id ? 'PUT' : 'POST';
  const response = await fetch(endpoint, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...polizaData, ...regStatus })
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'No se pudo guardar la póliza.');
  }
  return response.json().catch(() => polizaData);
};
