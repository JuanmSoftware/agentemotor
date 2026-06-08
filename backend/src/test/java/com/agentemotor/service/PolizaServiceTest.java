package com.agentemotor.service;

import com.agentemotor.dto.RenovacionRequestDTO;
import com.agentemotor.exception.BadRequestException;
import com.agentemotor.model.*;
import com.agentemotor.repository.GestionRepository;
import com.agentemotor.repository.PolizaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class PolizaServiceTest {

    @Mock
    private PolizaRepository polizaRepository;

    @Mock
    private GestionRepository gestionRepository;

    @InjectMocks
    private PolizaService polizaService;

    @Test
    void testPolizaVencidaDentroDeVentanaDeGracia() {
        // GIVEN: Una póliza con fechaFin = hoy - 15 días (dentro del periodo de 30 días)
        LocalDate hoy = LocalDate.now();
        LocalDate fechaFin = hoy.minusDays(15);

        // WHEN: Se calculan dinámicamente sus estados y prioridades
        EstadoRegulatorio estado = polizaService.calcularEstadoRegulatorio(fechaFin, hoy);
        int diasRestantes = polizaService.calcularDiasRestantesGracia(fechaFin, hoy, estado);
        Prioridad prioridad = polizaService.calcularPrioridad(estado, EstadoGestion.PENDIENTE);

        // THEN: Validar el semáforo y días restantes
        assertEquals(EstadoRegulatorio.VENCIDA_EN_GRACIA, estado, 
                "Una póliza vencida hace 15 días debe ser clasificada en periodo de gracia.");
        assertEquals(15, diasRestantes, 
                "Deben restar exactamente 15 días de gracia regulatoria.");
        assertEquals(Prioridad.ALTA, prioridad, 
                "La prioridad debe ser ALTA al estar vencida y sin gestionar.");
    }

    @Test
    void testPolizaFueraDeVentanaDeGracia() {
        // GIVEN: Una póliza con fechaFin = hoy - 35 días (supera la ventana de 30 días)
        LocalDate hoy = LocalDate.now();
        LocalDate fechaFin = hoy.minusDays(35);

        /*
         * IMPACTO EN EL NEGOCIO (CONTEXTO REGULATORIO COLOMBIANO):
         * Al superar la ventana de gracia de 30 días posteriores al vencimiento sin una renovación
         * formalizada, se pierde de manera definitiva el derecho de exclusividad del intermediario actual.
         * En este punto, la póliza ya no puede renovarse conservando el historial del cliente (antigüedad, 
         * bonos de no reclamación, etc.). Se considera "Negocio Nuevo", lo que obliga al asesor a 
         * competir en el mercado abierto contra cualquier otra InsurTech o intermediario del sector.
         * Representa un caso crítico de abandono involuntario (churn) que el sistema debe reportar con
         * prioridad ALTA para tomar acciones comerciales de recuperación de emergencia.
         */

        // WHEN: Se calculan dinámicamente sus estados y prioridades
        EstadoRegulatorio estado = polizaService.calcularEstadoRegulatorio(fechaFin, hoy);
        Prioridad prioridad = polizaService.calcularPrioridad(estado, EstadoGestion.PENDIENTE);

        // THEN: Validar la expiración regulatoria y prioridad de alerta
        assertEquals(EstadoRegulatorio.FUERA_VENTANA, estado, 
                "Una póliza vencida hace 35 días está fuera de la ventana de exclusividad.");
        assertEquals(Prioridad.ALTA, prioridad, 
                "Debe marcar prioridad ALTA para alertar sobre la pérdida de historial del cliente.");
    }

    @Test
    void testFlujoCompletoDeRenovacion() {
        // GIVEN: Una póliza original vencida en gracia (hace 15 días) asociada a un cliente
        LocalDate hoy = LocalDate.now();
        
        Cliente cliente = new Cliente("Carlos Mendoza", "1019082345", "+57 311 234 5678", "carlos@email.com");
        cliente.setId(1L);

        Poliza original = new Poliza(
                cliente,
                "POL-ORIGINAL-999",
                "Autos",
                "Seguros Bolívar",
                hoy.minusDays(15).minusYears(1),
                hoy.minusDays(15),
                new BigDecimal("1800000.00"),
                EstadoGestion.PENDIENTE
        );
        original.setId(101L);

        RenovacionRequestDTO dto = new RenovacionRequestDTO(
                "POL-NUEVA-999",
                hoy.minusDays(14),
                hoy.minusDays(14).plusYears(1), // Nueva vigencia por un año
                new BigDecimal("1850000.00")
        );

        when(polizaRepository.findById(101L)).thenReturn(Optional.of(original));
        when(polizaRepository.findByNumeroPoliza("POL-NUEVA-999")).thenReturn(Optional.empty());
        when(polizaRepository.save(any(Poliza.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // WHEN: Se procesa la renovación a través del servicio
        Poliza nuevaPoliza = polizaService.renovarPoliza(101L, dto);

        // THEN: Validaciones críticas de la transacción atómica
        
        // 1. La póliza original debe quedar marcada como RENOVADA
        assertEquals(EstadoGestion.RENOVADA, original.getEstadoGestion(),
                "La póliza original debe transicionar al estado final RENOVADA.");

        // 2. Se debe crear una nueva póliza activa con estadoGestion = PENDIENTE para el mismo cliente
        assertNotNull(nuevaPoliza, "El flujo debe retornar el nuevo objeto póliza creado.");
        assertEquals(cliente, nuevaPoliza.getCliente(), "La nueva póliza debe asignarse al mismo cliente.");
        assertEquals("POL-NUEVA-999", nuevaPoliza.getNumeroPoliza());
        assertEquals(EstadoGestion.PENDIENTE, nuevaPoliza.getEstadoGestion(),
                "La nueva póliza arranca su ciclo en estado de gestión PENDIENTE.");

        // 3. La nueva póliza debe evaluarse con estadoRegulatorio = VIGENTE (vence en un año)
        EstadoRegulatorio estadoNueva = polizaService.calcularEstadoRegulatorio(nuevaPoliza.getFechaFin(), hoy);
        assertEquals(EstadoRegulatorio.VIGENTE, estadoNueva,
                "La nueva póliza de renovación debe nacer con estado regulatorio VIGENTE.");

        // Verificar interacciones de repositorios y logs
        verify(polizaRepository).save(original);
        verify(polizaRepository).save(nuevaPoliza);
        verify(gestionRepository).save(any(Gestion.class));
    }
}
