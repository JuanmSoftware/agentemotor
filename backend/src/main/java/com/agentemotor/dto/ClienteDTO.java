package com.agentemotor.dto;

public record ClienteDTO(
    Long id,
    String nombre,
    String documentoIdentidad,
    String telefono,
    String email
) {}
