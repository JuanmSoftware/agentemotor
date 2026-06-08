# Fase 05: Pruebas Unitarias e Integración (Tests de Negocio)

Esta fase documenta el diseño e implementación de las pruebas automatizadas del core del negocio.

---

## 1. Prompt Enviado por el Usuario
> Construye los tests para el backend Spring Boot de Agentemotor. Necesito 3 tests del caso más crítico del negocio: la lógica de la ventana regulatoria de 30 días.
> Stack: Java 21 + Spring Boot 3.3.x + JUnit 5 + Mockito
> Los 3 tests que necesito en PolizaServiceTest.java:
> * Test 1 — Póliza vencida dentro de la ventana de gracia (venció hace 15 días, diasRestantesGracia = 15, prioridad = ALTA)
> * Test 2 — Póliza fuera de la ventana de gracia (venció hace 35 días, prioridad = ALTA, documentar impacto comercial con comentario)
> * Test 3 — Flujo completo de renovación (vencida en gracia pasa a RENOVADA, crea nueva póliza PENDIENTE y con estado regulatorio VIGENTE)
> 
> Requerimientos técnicos: Usar LocalDate.now() dinámico, Mockito, aserciones reales, nombres descriptivos.

---

## 2. Respuesta Recibida de la IA
Se escribió la clase [PolizaServiceTest.java](file:///c:/Users/Juan/Desktop/agentemotor/backend/src/test/java/com/agentemotor/service/PolizaServiceTest.java) estructurando los 3 tests requeridos:
1. **`testPolizaVencidaDentroDeVentanaDeGracia`**: Configura una póliza con vencimiento de 15 días en el pasado. Verifica mediante aserciones que su estado sea `VENCIDA_EN_GRACIA`, que resten 15 días de gracia y que su prioridad sea `ALTA`.
2. **`testPolizaFueraDeVentanaDeGracia`**: Configura una póliza vencida hace 35 días. Verifica que el estado sea `FUERA_VENTANA` y prioridad `ALTA`. Incluye en el cuerpo del test un comentario que detalla por qué pasados los 30 días de la regulación se pierde la exclusividad y el historial del cliente en el mercado colombiano (churn).
3. **`testFlujoCompletoDeRenovacion`**: Mockea la póliza original y simula la renovación. Verifica que la póliza original transicione a `RENOVADA`, que se registre la nota de bitácora y que se genere una nueva póliza en estado de gestión `PENDIENTE` y con estado regulatorio calculado como `VIGENTE` (vence en un año).

---

## 3. Decisiones Tomadas y Justificación
1. **Aislamiento absoluto con Mockito:** Al mockear los repositorios de JPA, los tests unitarios no dependen de la existencia física del archivo `agentemotor.db` ni de que la base de datos de SQLite esté levantada. Esto agiliza la ejecución en cualquier servidor de Integración Continua (CI).
2. **Uso riguroso de aserciones de comportamiento:** En lugar de validaciones booleanas simples (`assertTrue`), se utilizaron aserciones específicas (`assertEquals(EstadoRegulatorio.VENCIDA_EN_GRACIA, estado)`) acompañadas de mensajes explicativos en español en cada assert. Esto facilita identificar qué falló exactamente si se rompe la lógica en un futuro refactor.
3. **Fechas dinámicas basadas en LocalDate.now():** Evitar el hardcoding de fechas (ej. "2026-06-03"). Si se hubieran fijado fechas absolutas de calendario, al cabo de unos meses los tests fallarían porque la distancia temporal con la fecha de corrida del test cambiaría. Al calcular `fechaFin` dinámicamente con `.minusDays(15)` o `.minusDays(35)` respecto al día actual, los tests mantendrán su validez matemática e inmunidad al paso del tiempo de forma perpetua.
