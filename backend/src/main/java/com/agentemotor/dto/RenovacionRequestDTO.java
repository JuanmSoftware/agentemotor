package com.agentemotor.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RenovacionRequestDTO(
    String numeroPoliza,
    LocalDate fechaInicio,
    LocalDate fechaFin,
    BigDecimal valorPrima
) {}
