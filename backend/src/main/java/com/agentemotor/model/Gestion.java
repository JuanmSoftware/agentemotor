package com.agentemotor.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gestion")
public class Gestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "poliza_id", nullable = false)
    private Poliza poliza;

    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_anterior")
    private EstadoGestion estadoAnterior;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_nuevo", nullable = false)
    private EstadoGestion estadoNuevo;

    @Column(columnDefinition = "TEXT")
    private String notas;

    public Gestion() {}

    public Gestion(Poliza poliza, LocalDateTime fechaRegistro, EstadoGestion estadoAnterior, EstadoGestion estadoNuevo, String notas) {
        this.poliza = poliza;
        this.fechaRegistro = fechaRegistro;
        this.estadoAnterior = estadoAnterior;
        this.estadoNuevo = estadoNuevo;
        this.notas = notas;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Poliza getPoliza() {
        return poliza;
    }

    public void setPoliza(Poliza poliza) {
        this.poliza = poliza;
    }

    public LocalDateTime getFechaRegistro() {
        return fechaRegistro;
    }

    public void setFechaRegistro(LocalDateTime fechaRegistro) {
        this.fechaRegistro = fechaRegistro;
    }

    public EstadoGestion getEstadoAnterior() {
        return estadoAnterior;
    }

    public void setEstadoAnterior(EstadoGestion estadoAnterior) {
        this.estadoAnterior = estadoAnterior;
    }

    public EstadoGestion getEstadoNuevo() {
        return estadoNuevo;
    }

    public void setEstadoNuevo(EstadoGestion estadoNuevo) {
        this.estadoNuevo = estadoNuevo;
    }

    public String getNotas() {
        return notas;
    }

    public void setNotas(String notas) {
        this.notas = notas;
    }
}
