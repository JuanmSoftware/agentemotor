# Agentemotor Policy Management MVP

Este proyecto es una plataforma de gestión de renovaciones de pólizas de seguros y retención de clientes para intermediarios en Colombia. Está diseñado para optimizar el flujo de trabajo diario de asesores (como María), priorizando su cartera en base a la ventana regulatoria de exclusividad colombiana de 30 días de gracia.

---

## 1. Cómo correrlo

Asegúrate de contar con **Java 21** y **Node.js (LTS)** instalados en el sistema operativo. Ejecuta los siguientes comandos desde la raíz del proyecto:

### Comando 1: Arrancar el Backend (Spring Boot + SQLite)
```bash
mvn -f backend/pom.xml spring-boot:run
```
*El backend levantará el servidor REST en `http://localhost:8080` y creará la base de datos física `agentemotor.db` en la carpeta `backend/`.*

### Comando 2: Instalar dependencias del Frontend
```bash
npm --prefix frontend install
```

### Comando 3: Arrancar el Frontend (React + Vite)
```bash
npm --prefix frontend run dev
```
*El frontend iniciará en `http://localhost:5173`. Accede a través de tu navegador.*

---

## 2. Decisiones de diseño

* **SQLite sobre H2 en memoria:** Se seleccionó SQLite para persistir la base de datos en un archivo local (`agentemotor.db`). Esto permite detener e iniciar el backend sin perder las pólizas renovadas o las notas de bitácora ingresadas por el asesor, facilitando una evaluación realista de la persistencia que H2 in-memory no permite.
* **Cálculo dinámico de estados regulatorios con `LocalDate.now()`:** Persistir la prioridad o el estado regulatorio ("Vigente", "Vencida en Gracia") en la base de datos introduce desincronización a medida que transcurre el tiempo. Calcularlos en memoria del backend al momento de consultar el endpoint `/api/polizas/dashboard` garantiza un semáforo de criticidad exacto y en tiempo real sin requerir tareas programadas (Cron/Triggers).
* **Pantalla única densa en lugar de multi-page routing:** El usuario final (asesores de seguros) requiere velocidad operativa y viene de flujos basados en Excel. Dividir la gestión en múltiples pantallas con routing añade clics y tiempos de carga innecesarios. Se diseñó un dashboard consolidado de alta densidad con un panel lateral (Drawer) transaccional para agilizar el registro de llamadas.
* **Java Records para los DTOs:** Introducidos nativamente en Java, se utilizaron Records para definir los DTOs del sistema ([PolizaDashboardDTO](file:///c:/Users/Juan/Desktop/agentemotor/backend/src/main/java/com/agentemotor/dto/PolizaDashboardDTO.java), [RenovacionRequestDTO](file:///c:/Users/Juan/Desktop/agentemotor/backend/src/main/java/com/agentemotor/dto/RenovacionRequestDTO.java)). Garantizan inmutabilidad por diseño y eliminan código de infraestructura boilerplate sin requerir herramientas de compilación externas como Lombok.

---

## 3. Qué dejé fuera y por qué

* **Mecanismo de Autenticación y JWT:** Se asume sesión única para María en el MVP. Añadir capas de seguridad de Spring Security incrementaría el tiempo de desarrollo y la complejidad de la prueba sin aportar valor al core del problema (la ventana crítica de 30 días de la regulación colombiana).
* **Integración con aseguradoras (APIs de terceros):** Las aseguradoras en Colombia exigen credenciales corporativas, canales VPN dedicados y manejan formatos de mensajería muy heterogéneos. La carga de datos se simula en el arranque mediante semilla e interacciones del asesor.
* **Envío automático de notificaciones (SMS/WhatsApp):** Se omite en el MVP para evitar dependencias de APIs de pago externas (Twilio/Meta). Se prioriza el ordenamiento y estructuración del dashboard para optimizar la llamada telefónica tradicional de María.

---

## 4. Si esto fuera a producción mañana, qué le falta

1. **Manejo explícito de Zona Horaria (Colombia):** Los cálculos de `LocalDate.now()` en el backend deben forzar el uso de `ZoneId.of("America/Bogota")`. Si el servidor se despliega en nubes como AWS en zonas UTC, una póliza que vence a las 7:00 PM (hora colombiana) se calcularía como vencida el día de gracia siguiente, rompiendo la ventana de exclusividad por desfase horario.
2. **Índices de Base de Datos para Escala:** Para soportar 1.8M de cotizaciones, se deben migrar de SQLite a PostgreSQL y crear índices compuestos sobre `poliza(advisor_id, fecha_fin)` y `gestion(poliza_id, fecha_registro DESC)`. De lo contrario, la latencia del dashboard se degradará exponencialmente a medida que crezca la cartera de pólizas del intermediario.
3. **Seguridad a nivel de fila (Multi-tenant Isolation):** Implementar aislamiento de datos de cliente para evitar fugas de información. Como los asesores compiten entre sí, es crítico validar que el `advisor_id` de la póliza consultada corresponda exactamente al intermediario autenticado en el token JWT de la petición.
4. **Rate Limiting y Control de Transacciones Concurrentes:** Implementar limitadores de tasa (Rate Limiting con Bucket4j o Redis) en el endpoint `/api/polizas/{id}/renovar`. Previene clicks dobles accidentales del usuario o ataques DoS que puedan resultar en la duplicación indebida de pólizas de renovación activas en el core del negocio.

---

## 5. Tiempo aproximado invertido

- Análisis y spec.md: 45 min
- Backend Spring Boot: 1.5 horas
- Frontend React + Vite: 1 hora
- Tests: 20 min
- Code Review: 25 min
- **Total: ~4 horas**

---

## 6. Qué mejoraría de esta prueba técnica

* **Argumentación:** En lugar de requerir que el backend inicialice las tablas locales de forma interna a través de una semilla en código Java, sería más limpio proveer un archivo de volcado SQL (`seed.sql`) o un contenedor Docker Compose que levante una base de datos PostgreSQL parametrizada. Esto independiza la inicialización de datos de la lógica interna de Spring Boot, facilitando pruebas de rendimiento con volúmenes reales de cotizaciones (100k+ registros) directamente desde base de datos.

---

## 7. Video

[Ver demostración en video de la plataforma - Loom](https://drive.google.com/file/d/1-C0PsLJS16SeGJSNDciolMkOUKor4TES/view?usp=drive_link)
