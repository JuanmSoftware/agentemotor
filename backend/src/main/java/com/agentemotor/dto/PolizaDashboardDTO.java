package com.agentemotor.dto;

import com.agentemotor.model.EstadoGestion;
import com.agentemotor.model.EstadoRegulatorio;
import com.agentemotor.model.Prioridad;

import java.math.BigDecimal;
import java.time.LocalDate;

public record PolizaDashboardDTO(
    Long id,
    ClienteDTO cliente,
    String numeroPoliza,
    String ramo,
    String aseguradora,
    LocalDate fechaInicio,
    LocalDate fechaFin,
    BigDecimal valorPrima,
    EstadoGestion estadoGestion,
    EstadoRegulatorio estadoRegulatorio,
    int diasRestantesGracia,
    Prioridad prioridad
) {}
