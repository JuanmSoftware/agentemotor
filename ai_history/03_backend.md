# Fase 03: Implementación del Backend (Spring Boot + SQLite)

Esta fase documenta el desarrollo y decisiones técnicas del backend de Spring Boot.

---

## 1. Prompt Enviado por el Usuario
> Construye el proyecto completo de backend en Java Spring Boot para el sistema de gestión de pólizas de Agentemotor. Usa este spec como fuente de verdad:
> Stack: Java 21 + Spring Boot 3 + Spring Data JPA + SQLite + Maven
> Entidades y modelo de datos...
> Lógica de negocio crítica...
> Endpoints requeridos...
> CORS habilitado...
> Datos seed realistas al arrancar...
> Estructura de proyecto...

---

## 2. Respuesta Recibida de la IA
Se implementó el backend estructurando las siguientes capas y clases:
1. **Configuración de persistencia SQLite:** `pom.xml` con dependencias `sqlite-jdbc` y configuración de Hibernate Dialect en `application.properties` (`org.hibernate.community.dialect.SQLiteDialect`).
2. **Entidades JPA:** `Cliente.java`, `Poliza.java` y `Gestion.java` mapeadas correctamente mediante anotaciones de JPA.
3. **Repositorios JPA:** Interfaces extendiendo `JpaRepository` para las 3 entidades.
4. **DTOs (Java 21 Records):** `ClienteDTO`, `PolizaDashboardDTO`, `GestionRequestDTO` y `RenovacionRequestDTO`.
5. **Servicio (`PolizaService.java`):** Lógica del semáforo, cálculo de días restantes y las transacciones de renovación y gestión.
6. **Manejo de Excepciones:** `ResourceNotFoundException`, `BadRequestException` y `GlobalExceptionHandler`.
7. **Semilla de datos dinámica:** `DataSeedConfig.java` inyectando 8 pólizas iniciales calculadas con base en `LocalDate.now()`.
8. **Controlador:** `PolizaController.java` exponiendo la API y habilitando `@CrossOrigin(origins = "http://localhost:5173")`.

---

## 3. Decisiones Tomadas y Justificación
1. **Soporte SQLite en Spring Boot 3 / Hibernate 6:** En Hibernate 6, los dialectos antiguos de SQLite no funcionan. Se decidió configurar `org.hibernate.community.dialect.SQLiteDialect` de la comunidad de Hibernate, que viene embebido y es totalmente compatible con el DDL automático y persistencia de Spring Boot 3.
2. **Restricción estricta de actualización de estado:** En el servicio se decidió lanzar un error de validación `BadRequestException` si se intentaba actualizar el estado de la póliza a `RENOVADA` en el endpoint de gestión genérico (`PATCH /api/polizas/{id}/gestion`). Esto protege la integridad del negocio, asegurando que para renovar se use obligatoriamente el endpoint transaccional correspondiente (`POST /api/polizas/{id}/renovar`), el cual exige capturar los datos de la nueva póliza futura.
3. **Semilla dinámica con LocalDate.now():** Si se hubiesen insertado fechas fijas del año 2026, con el paso del tiempo la semilla dejaría de reflejar pólizas "vencidas en gracia" o "próximas a vencer" (todas expirarían eventualmente). Al calcular las fechas de la semilla como sumas o restas de días al día actual, la aplicación siempre arranca con datos en todas las criticidades de semáforo regulatorios requeridos.
4. **Java Records en DTOs:** Simplifica la transferencia de datos y garantiza inmutabilidad, eliminando el boilerplate de los getters clásicos.
