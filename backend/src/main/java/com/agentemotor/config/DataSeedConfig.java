package com.agentemotor.config;

import com.agentemotor.model.Cliente;
import com.agentemotor.model.EstadoGestion;
import com.agentemotor.model.Gestion;
import com.agentemotor.model.Poliza;
import com.agentemotor.repository.ClienteRepository;
import com.agentemotor.repository.GestionRepository;
import com.agentemotor.repository.PolizaRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataSeedConfig implements CommandLineRunner {

    private final ClienteRepository clienteRepository;
    private final PolizaRepository polizaRepository;
    private final GestionRepository gestionRepository;

    public DataSeedConfig(ClienteRepository clienteRepository,
                          PolizaRepository polizaRepository,
                          GestionRepository gestionRepository) {
        this.clienteRepository = clienteRepository;
        this.polizaRepository = polizaRepository;
        this.gestionRepository = gestionRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        // Ejecutar semilla únicamente si la base de datos está vacía
        if (clienteRepository.count() == 0) {
            System.out.println("====== INICIANDO SEMILLA DE DATOS REALISTAS PARA AGENTEMOTOR ======");

            // 1. Crear clientes 
            Cliente cliente1 = new Cliente("Juan Carlos Pérez", "1019082345", "+57 311 234 5678", "juan.perez@email.com");
            Cliente cliente2 = new Cliente("María Camila Gómez", "1032456789", "+57 315 987 6543", "maria.gomez@email.com");
            Cliente cliente3 = new Cliente("Andrés Felipe Restrepo", "79883492", "+57 320 456 1234", "andres.restrepo@email.com");
            Cliente cliente4 = new Cliente("Diana Carolina Rojas", "1020478392", "+57 318 654 9870", "diana.rojas@email.com");
            Cliente cliente5 = new Cliente("Alejandro Patiño", "80123984", "+57 312 789 4561", "alejandro.patino@email.com");

            clienteRepository.saveAll(List.of(cliente1, cliente2, cliente3, cliente4, cliente5));

            LocalDate hoy = LocalDate.now();

            // 2. Crear Pólizas en diferentes estados regulatorios según la regla colombiana

            // Póliza 1: VENCIDA_EN_GRACIA (Venció hace 10 días, le quedan 20 días de gracia)
            Poliza pol1 = new Poliza(
                    cliente1,
                    "AUT-10023",
                    "Autos",
                    "Seguros Bolívar",
                    hoy.minusDays(10).minusYears(1),
                    hoy.minusDays(10),
                    new BigDecimal("1850000.00"),
                    EstadoGestion.PENDIENTE
            );

            // Póliza 2: VENCIDA_EN_GRACIA (Venció hace 25 días, le quedan 5 días de gracia)
            Poliza pol2 = new Poliza(
                    cliente2,
                    "AUT-88934",
                    "Autos",
                    "Sura Seguros",
                    hoy.minusDays(25).minusYears(1),
                    hoy.minusDays(25),
                    new BigDecimal("2100000.00"),
                    EstadoGestion.EN_PROCESO
            );

            // Póliza 3: FUERA_VENTANA (Venció hace 45 días, requiere nueva captación)
            Poliza pol3 = new Poliza(
                    cliente3,
                    "VID-44561",
                    "Vida",
                    "Allianz",
                    hoy.minusDays(45).minusYears(1),
                    hoy.minusDays(45),
                    new BigDecimal("450000.00"),
                    EstadoGestion.PENDIENTE
            );

            // Póliza 4: PROXIMA_A_VENCER (Vence en 2 días)
            Poliza pol4 = new Poliza(
                    cliente4,
                    "HOG-33928",
                    "Hogar",
                    "Axa Colpatria",
                    hoy.plusDays(2).minusYears(1),
                    hoy.plusDays(2),
                    new BigDecimal("780000.00"),
                    EstadoGestion.PENDIENTE
            );

            // Póliza 5: PROXIMA_A_VENCER (Vence en 5 días)
            Poliza pol5 = new Poliza(
                    cliente5,
                    "AUT-55462",
                    "Autos",
                    "La Equidad Seguros",
                    hoy.plusDays(5).minusYears(1),
                    hoy.plusDays(5),
                    new BigDecimal("1550000.00"),
                    EstadoGestion.EN_PROCESO
            );

            // Póliza 6: VIGENTE CONTROLADA (Vence en 45 días)
            Poliza pol6 = new Poliza(
                    cliente1,
                    "VID-11234",
                    "Vida",
                    "Sura Seguros",
                    hoy.plusDays(45).minusMonths(6),
                    hoy.plusDays(45),
                    new BigDecimal("300000.00"),
                    EstadoGestion.PENDIENTE
            );

            // Póliza 7: VIGENTE CONTROLADA (Vence en 120 días)
            Poliza pol7 = new Poliza(
                    cliente2,
                    "AUT-99012",
                    "Autos",
                    "Seguros del Estado",
                    hoy.plusDays(120).minusYears(1),
                    hoy.plusDays(120),
                    new BigDecimal("2800000.00"),
                    EstadoGestion.PENDIENTE
            );

            // Póliza 8: VIGENTE pero ya fue gestionada como RENOVADA
            Poliza pol8 = new Poliza(
                    cliente3,
                    "AUT-33499",
                    "Autos",
                    "Allianz",
                    hoy.plusDays(15).minusYears(1),
                    hoy.plusDays(15),
                    new BigDecimal("1900000.00"),
                    EstadoGestion.RENOVADA
            );

            polizaRepository.saveAll(List.of(pol1, pol2, pol3, pol4, pol5, pol6, pol7, pol8));

            // 3. Crear algunas interacciones históricas (Gestiones) para la bitácora
            Gestion ges1 = new Gestion(
                    pol2,
                    LocalDateTime.now().minusDays(2),
                    EstadoGestion.PENDIENTE,
                    EstadoGestion.EN_PROCESO,
                    "Se llamó al cliente. Manifiesta interés en continuar, pero está evaluando el costo de la prima."
            );

            Gestion ges2 = new Gestion(
                    pol5,
                    LocalDateTime.now().minusDays(1),
                    EstadoGestion.PENDIENTE,
                    EstadoGestion.EN_PROCESO,
                    "Llamada contestada. María agenda cita telefónica para mañana a las 10:00 AM para formalizar."
            );

            Gestion ges3 = new Gestion(
                    pol8,
                    LocalDateTime.now().minusDays(3),
                    EstadoGestion.EN_PROCESO,
                    EstadoGestion.RENOVADA,
                    "Renovación exitosa. Cliente acepta misma cobertura de Allianz."
            );

            gestionRepository.saveAll(List.of(ges1, ges2, ges3));

            System.out.println("====== SEMILLA DE DATOS FINALIZADA CON ÉXITO ======");
        } else {
            System.out.println("====== BASE DE DATOS YA TIENE REGISTROS, EXCLUYENDO SEMILLA ======");
        }
    }
}
