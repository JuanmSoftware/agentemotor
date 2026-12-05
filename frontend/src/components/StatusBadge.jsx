export function RegulatoryStatusBadge({ poliza }) {
  const { estadoRegulatorio, diasRestantesGracia, fechaFin } = poliza;

  if (estadoRegulatorio === 'PROXIMA_A_VENCER') {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const fin = new Date(`${fechaFin}T00:00:00`);
    const diffDays = Math.ceil((fin - hoy) / (1000 * 60 * 60 * 24));
    const diasText =
      diffDays <= 0 ? 'hoy' : diffDays === 1 ? 'mañana' : `en ${diffDays}d`;

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-amber-50 text-amber-700 border-amber-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
        Próxima ({diasText})
      </span>
    );
  }

  if (estadoRegulatorio === 'VENCIDA_EN_GRACIA') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-rose-50 text-rose-700 border-rose-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
        Vencida · {diasRestantesGracia}d gracia
      </span>
    );
  }

  if (estadoRegulatorio === 'FUERA_VENTANA') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-rose-50 text-rose-700 border-rose-200 whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
        Vencida · Fuera de ventana
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border bg-emerald-50 text-emerald-700 border-emerald-200 whitespace-nowrap">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
      Vigente
    </span>
  );
}

export function GestionStatusBadge({ estado }) {
  const styles = {
    PENDIENTE: 'bg-gray-100 text-gray-700 border-gray-200',
    EN_PROCESO: 'bg-blue-50 text-blue-700 border-blue-200',
    RENOVADA: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    NO_RENOVADA: 'bg-rose-50 text-rose-700 border-rose-200'
  };

  const labels = {
    PENDIENTE: 'Pendiente',
    EN_PROCESO: 'En proceso',
    RENOVADA: 'Renovada',
    NO_RENOVADA: 'No renovada'
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border whitespace-nowrap ${
        styles[estado] || 'bg-gray-100 text-gray-700 border-gray-200'
      }`}
    >
      {labels[estado] || estado?.replace('_', ' ')}
    </span>
  );
}
