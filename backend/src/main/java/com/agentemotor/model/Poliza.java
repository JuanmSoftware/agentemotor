package com.agentemotor.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "poliza")
public class Poliza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(name = "numero_poliza", nullable = false, unique = true)
    private String numeroPoliza;

    @Column(nullable = false)
    private String ramo;

    @Column(nullable = false)
    private String aseguradora;

    @Column(name = "fecha_inicio", nullable = false)
    private LocalDate fechaInicio;

    @Column(name = "fecha_fin", nullable = false)
    private LocalDate fechaFin;

    @Column(name = "valor_prima", nullable = false)
    private BigDecimal valorPrima;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado_gestion", nullable = false)
    private EstadoGestion estadoGestion;

    public Poliza() {}

    public Poliza(Cliente cliente, String numeroPoliza, String ramo, String aseguradora,
                  LocalDate fechaInicio, LocalDate fechaFin, BigDecimal valorPrima, EstadoGestion estadoGestion) {
        this.cliente = cliente;
        this.numeroPoliza = numeroPoliza;
        this.ramo = ramo;
        this.aseguradora = aseguradora;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.valorPrima = valorPrima;
        this.estadoGestion = estadoGestion;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Cliente getCliente() {
        return cliente;
    }

    public void setCliente(Cliente cliente) {
        this.cliente = cliente;
    }

    public String getNumeroPoliza() {
        return numeroPoliza;
    }

    public void setNumeroPoliza(String numeroPoliza) {
        this.numeroPoliza = numeroPoliza;
    }

    public String getRamo() {
        return ramo;
    }

    public void setRamo(String ramo) {
        this.ramo = ramo;
    }

    public String getAseguradora() {
        return aseguradora;
    }

    public void setAseguradora(String aseguradora) {
        this.aseguradora = aseguradora;
    }

    public LocalDate getFechaInicio() {
        return fechaInicio;
    }

    public void setFechaInicio(LocalDate fechaInicio) {
        this.fechaInicio = fechaInicio;
    }

    public LocalDate getFechaFin() {
        return fechaFin;
    }

    public void setFechaFin(LocalDate fechaFin) {
        this.fechaFin = fechaFin;
    }

    public BigDecimal getValorPrima() {
        return valorPrima;
    }

    public void setValorPrima(BigDecimal valorPrima) {
        this.valorPrima = valorPrima;
    }

    public EstadoGestion getEstadoGestion() {
        return estadoGestion;
    }

    public void setEstadoGestion(EstadoGestion estadoGestion) {
        this.estadoGestion = estadoGestion;
    }
}
