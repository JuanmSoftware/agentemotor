package com.agentemotor.dto;

import com.agentemotor.model.EstadoGestion;

public record GestionRequestDTO(
    EstadoGestion nuevoEstado,
    String notas
) {}
