const addDays = (baseDate, days) => {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const today = new Date();

export const computeRegulatoryStatus = (fechaFinStr) => {
  if (!fechaFinStr) {
    return { estadoRegulatorio: 'VIGENTE', diasRestantesGracia: 0, prioridad: 'MEDIA' };
  }
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const fin = new Date(`${fechaFinStr}T00:00:00`);
  const diffDays = Math.ceil((fin - now) / (1000 * 60 * 60 * 24));

  if (diffDays > 15) {
    return { estadoRegulatorio: 'VIGENTE', diasRestantesGracia: 0, prioridad: 'BAJA' };
  }
  if (diffDays >= 0) {
    return { estadoRegulatorio: 'PROXIMA_A_VENCER', diasRestantesGracia: 0, prioridad: 'ALTA' };
  }
  const diasVencidos = Math.abs(diffDays);
  if (diasVencidos <= 30) {
    return {
      estadoRegulatorio: 'VENCIDA_EN_GRACIA',
      diasRestantesGracia: Math.max(0, 30 - diasVencidos),
      prioridad: 'ALTA'
    };
  }
  return { estadoRegulatorio: 'FUERA_VENTANA', diasRestantesGracia: 0, prioridad: 'ALTA' };
};

const rawDemoPolicies = [
  {
    id: 101,
    numeroPoliza: 'POL-2026-8410',
    placa: 'KLM-482',
    vehiculo: 'Mazda CX-30 Touring 2024',
    ramo: 'Todo Riesgo',
    aseguradora: 'SURA',
    valorPrima: 2850000,
    fechaInicio: addDays(today, -361),
    fechaFin: addDays(today, 4),
    estadoGestion: 'EN_PROCESO',
    cliente: {
      nombre: 'Camila Andrea Restrepo',
      documentoIdentidad: '1.037.642.190',
      telefono: '+57 310 482 9104',
      email: 'camila.restrepo@correo.co'
    }
  },
  {
    id: 102,
    numeroPoliza: 'POL-2026-7392',
    placa: 'JTR-915',
    vehiculo: 'Toyota Corolla Cross XEi 2023',
    ramo: 'Todo Riesgo',
    aseguradora: 'Seguros Bolívar',
    valorPrima: 3420000,
    fechaInicio: addDays(today, -373),
    fechaFin: addDays(today, -8),
    estadoGestion: 'PENDIENTE',
    cliente: {
      nombre: 'Santiago Vélez Montoya',
      documentoIdentidad: '71.789.334',
      telefono: '+57 315 790 2231',
      email: 'svelez@montoya.co'
    }
  },
  {
    id: 103,
    numeroPoliza: 'POL-2026-9104',
    placa: 'FGH-209',
    vehiculo: 'Kia Sportage GT-Line 2025',
    ramo: 'Todo Riesgo',
    aseguradora: 'Allianz',
    valorPrima: 3980000,
    fechaInicio: addDays(today, -120),
    fechaFin: addDays(today, 245),
    estadoGestion: 'RENOVADA',
    cliente: {
      nombre: 'Valentina Gómez Londoño',
      documentoIdentidad: '1.152.448.920',
      telefono: '+57 300 611 4509',
      email: 'vgomez@estudio.co'
    }
  },
  {
    id: 104,
    numeroPoliza: 'POL-2026-6621',
    placa: 'MNP-731',
    vehiculo: 'Renault Duster Intens 2022',
    ramo: 'Pérdida Total',
    aseguradora: 'AXA Colpatria',
    valorPrima: 1690000,
    fechaInicio: addDays(today, -356),
    fechaFin: addDays(today, 9),
    estadoGestion: 'PENDIENTE',
    cliente: {
      nombre: 'Andrés Felipe Cardenas',
      documentoIdentidad: '80.194.512',
      telefono: '+57 312 349 8870',
      email: 'acardenas@logistica.co'
    }
  },
  {
    id: 105,
    numeroPoliza: 'POL-2026-5508',
    placa: 'BVC-118',
    vehiculo: 'Chevrolet Onix Turbo RS 2023',
    ramo: 'Todo Riesgo',
    aseguradora: 'Mapfre',
    valorPrima: 1940000,
    fechaInicio: addDays(today, -405),
    fechaFin: addDays(today, -40),
    estadoGestion: 'NO_RENOVADA',
    cliente: {
      nombre: 'Laura Daniela Ospina',
      documentoIdentidad: '1.018.492.773',
      telefono: '+57 318 902 1140',
      email: 'lospina@consultores.co'
    }
  },
  {
    id: 106,
    numeroPoliza: 'POL-2026-8834',
    placa: 'RWT-640',
    vehiculo: 'Volkswagen Taos Highline 2024',
    ramo: 'Todo Riesgo',
    aseguradora: 'SURA',
    valorPrima: 3290000,
    fechaInicio: addDays(today, -65),
    fechaFin: addDays(today, 300),
    estadoGestion: 'RENOVADA',
    cliente: {
      nombre: 'Mateo Jiménez Salazar',
      documentoIdentidad: '98.665.210',
      telefono: '+57 301 554 7821',
      email: 'mjimenez@arquitectura.co'
    }
  },
  {
    id: 107,
    numeroPoliza: 'POL-2026-7945',
    placa: 'HJK-352',
    vehiculo: 'Suzuki Swift Hybrid 2024',
    ramo: 'Responsabilidad Civil',
    aseguradora: 'HDI Seguros',
    valorPrima: 1280000,
    fechaInicio: addDays(today, -363),
    fechaFin: addDays(today, 2),
    estadoGestion: 'EN_PROCESO',
    cliente: {
      nombre: 'Paula Andrea Herrera',
      documentoIdentidad: '1.020.814.305',
      telefono: '+57 314 228 6712',
      email: 'paula.herrera@finanzas.co'
    }
  },
  {
    id: 108,
    numeroPoliza: 'POL-2026-8219',
    placa: 'DLP-504',
    vehiculo: 'Ford Ranger XLT 4x4 2023',
    ramo: 'Todo Riesgo',
    aseguradora: 'Liberty Seguros',
    valorPrima: 4650000,
    fechaInicio: addDays(today, -379),
    fechaFin: addDays(today, -14),
    estadoGestion: 'EN_PROCESO',
    cliente: {
      nombre: 'Carlos Alberto Mejía',
      documentoIdentidad: '79.541.890',
      telefono: '+57 311 875 3049',
      email: 'cmejia@agroindustrial.co'
    }
  },
  {
    id: 109,
    numeroPoliza: 'POL-2026-9350',
    placa: 'NQX-887',
    vehiculo: 'Hyundai Tucson NX4 2025',
    ramo: 'Todo Riesgo',
    aseguradora: 'Allianz',
    valorPrima: 3560000,
    fechaInicio: addDays(today, -190),
    fechaFin: addDays(today, 175),
    estadoGestion: 'RENOVADA',
    cliente: {
      nombre: 'Mariana Torres Duque',
      documentoIdentidad: '1.094.918.221',
      telefono: '+57 316 401 9920',
      email: 'mtorres@saludmed.co'
    }
  },
  {
    id: 110,
    numeroPoliza: 'POL-2026-7112',
    placa: 'XYZ-129',
    vehiculo: 'Nissan Qashqai Exclusive 2022',
    ramo: 'Todo Riesgo',
    aseguradora: 'Seguros Bolívar',
    valorPrima: 2740000,
    fechaInicio: addDays(today, -353),
    fechaFin: addDays(today, 12),
    estadoGestion: 'PENDIENTE',
    cliente: {
      nombre: 'Juan Pablo Aristizábal',
      documentoIdentidad: '1.017.209.448',
      telefono: '+57 320 688 1204',
      email: 'jparistizabal@tech.co'
    }
  },
  {
    id: 111,
    numeroPoliza: 'POL-2026-6403',
    placa: 'PQR-963',
    vehiculo: 'BYD Yuan Plus EV 2024',
    ramo: 'Todo Riesgo',
    aseguradora: 'SURA',
    valorPrima: 4120000,
    fechaInicio: addDays(today, -45),
    fechaFin: addDays(today, 320),
    estadoGestion: 'RENOVADA',
    cliente: {
      nombre: 'Sofía Martínez Beltrán',
      documentoIdentidad: '1.032.490.811',
      telefono: '+57 317 512 4401',
      email: 'sofia.martinez@movilidad.co'
    }
  },
  {
    id: 112,
    numeroPoliza: 'POL-2026-7580',
    placa: 'TUV-417',
    vehiculo: 'Honda CR-V EX-L 2021',
    ramo: 'Pérdida Total',
    aseguradora: 'AXA Colpatria',
    valorPrima: 2380000,
    fechaInicio: addDays(today, -369),
    fechaFin: addDays(today, -4),
    estadoGestion: 'PENDIENTE',
    cliente: {
      nombre: 'Ricardo Enrique Navarro',
      documentoIdentidad: '19.482.710',
      telefono: '+57 313 940 5518',
      email: 'rnavarro@ingenieria.co'
    }
  }
];

export const createInitialDemoPolicies = () =>
  rawDemoPolicies.map((poliza) => ({
    ...poliza,
    ...computeRegulatoryStatus(poliza.fechaFin)
  }));

export const createInitialDemoGestiones = () => ({
  101: [
    {
      id: 1001,
      fechaRegistro: new Date(Date.now() - 86400000 * 2).toISOString(),
      estadoAnterior: 'PENDIENTE',
      estadoNuevo: 'EN_PROCESO',
      notas: 'Se envió comparativo de renovación con SURA manteniendo deducible del 10%. Cliente revisa propuesta.'
    }
  ],
  102: [
    {
      id: 1002,
      fechaRegistro: new Date(Date.now() - 86400000 * 5).toISOString(),
      estadoAnterior: null,
      estadoNuevo: 'PENDIENTE',
      notas: 'Alerta automática: póliza ingresó a ventana de gracia de 30 días. Pendiente primer contacto telefónico.'
    }
  ],
  107: [
    {
      id: 1003,
      fechaRegistro: new Date(Date.now() - 86400000).toISOString(),
      estadoAnterior: 'PENDIENTE',
      estadoNuevo: 'EN_PROCESO',
      notas: 'Cliente solicita cotización con cambio de cobertura a Todo Riesgo antes del vencimiento.'
    }
  ],
  108: [
    {
      id: 1004,
      fechaRegistro: new Date(Date.now() - 86400000 * 3).toISOString(),
      estadoAnterior: 'PENDIENTE',
      estadoNuevo: 'EN_PROCESO',
      notas: 'Llamada confirmada. Se acordó envío de link de pago para mantener continuidad sin inspección.'
    }
  ]
});
