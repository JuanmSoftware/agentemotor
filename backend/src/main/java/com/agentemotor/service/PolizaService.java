package com.agentemotor.service;

import com.agentemotor.dto.ClienteDTO;
import com.agentemotor.dto.PolizaDashboardDTO;
import com.agentemotor.dto.RenovacionRequestDTO;
import com.agentemotor.exception.BadRequestException;
import com.agentemotor.exception.ResourceNotFoundException;
import com.agentemotor.model.*;
import com.agentemotor.repository.GestionRepository;
import com.agentemotor.repository.PolizaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PolizaService {

    private final PolizaRepository polizaRepository;
    private final GestionRepository gestionRepository;

    public PolizaService(PolizaRepository polizaRepository, GestionRepository gestionRepository) {
        this.polizaRepository = polizaRepository;
        this.gestionRepository = gestionRepository;
    }

    /**
     * Calcula dinámicamente el estado regulatorio según la fecha actual.
     */
    public EstadoRegulatorio calcularEstadoRegulatorio(LocalDate fechaFin, LocalDate hoy) {
        if (fechaFin.isBefore(hoy.minusDays(30))) {
            return EstadoRegulatorio.FUERA_VENTANA;
        } else if (!fechaFin.isAfter(hoy.minusDays(1)) && !fechaFin.isBefore(hoy.minusDays(30))) {
            return EstadoRegulatorio.VENCIDA_EN_GRACIA;
        } else if (!fechaFin.isBefore(hoy) && !fechaFin.isAfter(hoy.plusDays(7))) {
            return EstadoRegulatorio.PROXIMA_A_VENCER;
        } else {
            return EstadoRegulatorio.VIGENTE;
        }
    }

    /**
     * Calcula los días restantes de gracia de la póliza si está vencida en gracia.
     */
    public int calcularDiasRestantesGracia(LocalDate fechaFin, LocalDate hoy, EstadoRegulatorio estado) {
        if (estado == EstadoRegulatorio.VENCIDA_EN_GRACIA) {
            long diasTranscurridos = ChronoUnit.DAYS.between(fechaFin, hoy);
            int restantes = 30 - (int) diasTranscurridos;
            return Math.max(restantes, 0);
        }
        return 0;
    }

    /**
     * Calcula la prioridad según el estado regulatorio y el estado de gestión de la póliza.
     */
    public Prioridad calcularPrioridad(EstadoRegulatorio estadoRegulatorio, EstadoGestion estadoGestion) {
        if (estadoGestion == EstadoGestion.RENOVADA || estadoGestion == EstadoGestion.NO_RENOVADA) {
            return Prioridad.BAJA;
        }
        return switch (estadoRegulatorio) {
            case FUERA_VENTANA, VENCIDA_EN_GRACIA -> Prioridad.ALTA;
            case PROXIMA_A_VENCER -> Prioridad.MEDIA;
            case VIGENTE -> Prioridad.BAJA;
        };
    }

    /**
     * Obtiene el listado de pólizas para el dashboard ordenadas por criticidad de atención.
     */
    @Transactional(readOnly = true)
    public List<PolizaDashboardDTO> getPolizasDashboard() {
        LocalDate hoy = LocalDate.now();
        List<Poliza> polizas = polizaRepository.findAll();

        return polizas.stream()
                .map(poliza -> {
                    EstadoRegulatorio estadoRegulatorio = calcularEstadoRegulatorio(poliza.getFechaFin(), hoy);
                    int diasRestantesGracia = calcularDiasRestantesGracia(poliza.getFechaFin(), hoy, estadoRegulatorio);
                    Prioridad prioridad = calcularPrioridad(estadoRegulatorio, poliza.getEstadoGestion());

                    Cliente cliente = poliza.getCliente();
                    ClienteDTO clienteDTO = new ClienteDTO(
                            cliente.getId(),
                            cliente.getNombre(),
                            cliente.getDocumentoIdentidad(),
                            cliente.getTelefono(),
                            cliente.getEmail()
                    );

                    return new PolizaDashboardDTO(
                            poliza.getId(),
                            clienteDTO,
                            poliza.getNumeroPoliza(),
                            poliza.getRamo(),
                            poliza.getAseguradora(),
                            poliza.getFechaInicio(),
                            poliza.getFechaFin(),
                            poliza.getValorPrima(),
                            poliza.getEstadoGestion(),
                            estadoRegulatorio,
                            diasRestantesGracia,
                            prioridad
                    );
                })
                .sorted((p1, p2) -> {
                    // Ordenar por prioridad: ALTA (0) -> MEDIA (1) -> BAJA (2)
                    int compPrioridad = p1.prioridad().compareTo(p2.prioridad());
                    if (compPrioridad != 0) {
                        return compPrioridad;
                    }
                    // Si tienen la misma prioridad, ordenar por fechaFin ascendente (las más urgentes de renovar primero)
                    return p1.fechaFin().compareTo(p2.fechaFin());
                })
                .collect(Collectors.toList());
    }

    /**
     * Actualiza el estado de gestión de una póliza y registra una nota en la bitácora.
     */
    @Transactional
    public Poliza actualizarGestion(Long id, EstadoGestion nuevoEstado, String notas) {
        Poliza poliza = polizaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Póliza no encontrada con ID: " + id));

        if (nuevoEstado == EstadoGestion.RENOVADA) {
            throw new BadRequestException("El estado RENOVADA solo puede asignarse a través del endpoint de renovación.");
        }

        EstadoGestion estadoAnterior = poliza.getEstadoGestion();
        poliza.setEstadoGestion(nuevoEstado);
        Poliza polizaActualizada = polizaRepository.save(poliza);

        Gestion gestion = new Gestion(
                polizaActualizada,
                LocalDateTime.now(),
                estadoAnterior,
                nuevoEstado,
                notas
        );
        gestionRepository.save(gestion);

        return polizaActualizada;
    }

    /**
     * Procesa la renovación de una póliza vencida o próxima a vencer.
     */
    @Transactional
    public Poliza renovarPoliza(Long id, RenovacionRequestDTO dto) {
        Poliza polizaOriginal = polizaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Póliza no encontrada con ID: " + id));

        if (polizaOriginal.getEstadoGestion() == EstadoGestion.RENOVADA) {
            throw new BadRequestException("La póliza ya se encuentra renovada.");
        }

        // Validar que el número de nueva póliza no esté duplicado en la BD
        if (polizaRepository.findByNumeroPoliza(dto.numeroPoliza()).isPresent()) {
            throw new BadRequestException("El número de póliza " + dto.numeroPoliza() + " ya está registrado en el sistema.");
        }

        EstadoGestion estadoAnterior = polizaOriginal.getEstadoGestion();
        polizaOriginal.setEstadoGestion(EstadoGestion.RENOVADA);
        polizaRepository.save(polizaOriginal);

        // Crear registro en la bitácora de gestiones
        Gestion gestion = new Gestion(
                polizaOriginal,
                LocalDateTime.now(),
                estadoAnterior,
                EstadoGestion.RENOVADA,
                "Póliza renovada efectivamente. Se generó el nuevo número de póliza: " + dto.numeroPoliza()
        );
        gestionRepository.save(gestion);

        // Crear la nueva póliza vigente
        Poliza nuevaPoliza = new Poliza(
                polizaOriginal.getCliente(),
                dto.numeroPoliza(),
                polizaOriginal.getRamo(),
                polizaOriginal.getAseguradora(),
                dto.fechaInicio(),
                dto.fechaFin(),
                dto.valorPrima(),
                EstadoGestion.PENDIENTE
        );

        return polizaRepository.save(nuevaPoliza);
    }

    /**
     * Obtiene el historial de gestiones de una póliza en orden cronológico descendente.
     */
    @Transactional(readOnly = true)
    public List<Gestion> getGestionesPorPoliza(Long polizaId) {
        if (!polizaRepository.existsById(polizaId)) {
            throw new ResourceNotFoundException("Póliza no encontrada con ID: " + polizaId);
        }
        return gestionRepository.findByPolizaIdOrderByFechaRegistroDesc(polizaId);
    }
}
