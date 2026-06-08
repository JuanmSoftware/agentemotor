# Especificación Técnica (spec.md) - Plataforma de Gestión de Renovaciones (Agentemotor MVP)

Este documento define la arquitectura, el modelo de datos, los flujos y los endpoints del sistema de gestión de pólizas diseñado para resolver la pérdida de retención de clientes de la asesora de seguros María.

---

## 1. Cómo entendí el problema

María gestiona **280 clientes activos** de manera rudimentaria en Excel. Esta gestión manual presenta tres problemas operativos graves:
1. **Falta de Proactividad:** Filtrar manualmente pólizas por vencer es propenso a errores humanos.
2. **Pérdida de la Ventana Regulatoria Crítica:** En Colombia, el intermediario tiene **hasta 30 días calendario posteriores al vencimiento** para renovar la póliza sin que el cliente pierda su historial (ej. bonificaciones de no reclamación en autos). Si se supera este límite de 30 días:
   - La renovación se trata como un negocio nuevo (sin beneficios de antigüedad).
   - Se pierde la exclusividad del intermediario, permitiendo que cualquier otro asesor compita en igualdad de condiciones.
3. **Falta de Trazabilidad:** Al usar Excel, no hay historial de gestiones (cuántas veces se llamó al cliente, por qué no renovó, en qué fecha se le contactó), lo que causa un churn estimado de **5 a 10 clientes al mes**.

El sistema propuesto automatiza la priorización de la cartera según el estado de vigencia y la ventana regulatoria de 30 días, asegurando que María enfoque sus llamadas diarias en las pólizas con mayor riesgo de pérdida de exclusividad.

---

## 2. Qué voy a construir y qué dejo fuera (con justificación)

### En Alcance (Dentro del MVP)
* **Backend REST API (Java + Spring Boot):**
  * Motor de cálculo dinámico para clasificar las pólizas en base a la fecha actual y la fecha de vencimiento, aplicando las reglas regulatorias colombianas.
  * API para listar, filtrar y registrar las interacciones de renovación.
* **Frontend React (Single Page App - React + Vite):**
  * Pantalla única de alta densidad de información (inspirada en un CRM operativo o un tablero Kanban/Lista priorizada) diseñada específicamente para reemplazar el flujo de Excel de María.
  * Visualización tipo semáforo que clasifica las alertas por criticidad regulatoria.
* **Persistencia Relacional (SQLite + Spring Data JPA):**
  * Base de datos local auto-contenida en un solo archivo para facilitar la portabilidad de la prueba técnica.
* **Pruebas Automatizadas:**
  * Tests unitarios y de integración para validar la lógica crítica de transición de estados y cálculo de la ventana de 30 días de gracia.

### Fuera de Alcance (Excluido con Justificación)
* **Módulo de Autenticación y Roles:** Se asume sesión única para María en el MVP. Añadir Spring Security / OAuth2 aumentaría la complejidad del código sin aportar valor al core del negocio en esta prueba técnica.
* **Integración con APIs de Aseguradoras:** Las aseguradoras colombianas tienen APIs heterogéneas y cerradas. El sistema operará con actualizaciones iniciadas por María (interfaz de usuario) o mediante carga de datos simulados.
* **Sistema de Notificaciones Automáticas (SMS/WhatsApp):** Se deja como mejora futura. El MVP se enfocará en optimizar la gestión de llamadas manuales de María proporcionándole la información priorizada.

---

## 3. Supuestos del Sistema

1. **Fecha del Servidor como Fuente de Verdad:** Los cálculos de vigencia y días de gracia se basan en la fecha actual del sistema (`LocalDate.now()`).
2. **Ciclo de Vida de una Póliza:** Una póliza renovada no se "sobreescribe"; se marca la actual como `RENOVADA` y se genera una nueva póliza asociada al cliente con su respectiva vigencia futura, manteniendo el histórico.
3. **Consistencia de Datos:** Todos los clientes tienen al menos un número telefónico de contacto válido, ya que el flujo principal de María es la llamada telefónica.

---

## 4. Flujos Principales del Sistema

### Flujo 1: Carga y Priorización del Dashboard (Semáforo de Criticidad)
Al cargar la aplicación, el sistema consulta la base de datos y calcula dinámicamente el estado regulatorio de las pólizas vigentes y vencidas:

| Estado Calculado | Rango de Días (Respecto al Vencimiento) | Criticidad | Acción Requerida |
| :--- | :--- | :--- | :--- |
| **Vencida en Gracia (Crítica)** | `[Fecha Vencimiento + 1]` hasta `[Fecha Vencimiento + 30]` | **Roja (Alta)** | Llamar inmediatamente. Quedan `< 30` días para perder exclusividad e historial. |
| **Próxima a Vencer** | `[Fecha Vencimiento - 7]` hasta `[Fecha Vencimiento]` | **Naranja (Media-Alta)** | Gestión preventiva antes de que venza. |
| **Vigente Controlada** | Menos de `[Fecha Vencimiento - 7]` | **Verde (Baja)** | Monitoreo general, no requiere acción inmediata. |
| **Expirada (Sin Cobertura)** | `> [Fecha Vencimiento + 30]` | **Gris (Pérdida)** | Fuera de ventana de gracia. Requiere cotización como cliente nuevo. |

### Flujo 2: Registro de Gestión y Renovación Efectiva
1. María selecciona un cliente en estado **Vencida en Gracia** o **Próxima a Vencer**.
2. Realiza la llamada. En la UI registra notas de seguimiento y cambia el estado de gestión a `EN_PROCESO`.
3. Si el cliente acepta renovar:
   * María hace clic en "Renovar".
   * El sistema solicita ingresar los datos de la nueva póliza (nueva fecha de fin de vigencia, prima, número de póliza si cambia).
   * El backend realiza una transacción atómica:
     * Transiciona el estado de la póliza anterior a `RENOVADA` de forma definitiva.
     * Crea un nuevo registro de póliza en estado `VIGENTE` para el mismo cliente con el nuevo periodo.

---

## 5. Modelo de Datos (Esquema Relacional)

Se propone un diseño relacional normalizado pero simplificado para SQLite:

```mermaid
erDiagram
    CLIENTE ||--o{ POLIZA : "posee"
    POLIZA ||--o{ GESTION : "registra"

    CLIENTE {
        INTEGER id PK
        VARCHAR nombre
        VARCHAR documento_identidad
        VARCHAR telefono
        VARCHAR email
    }

    POLIZA {
        INTEGER id PK
        INTEGER cliente_id FK
        VARCHAR numero_poliza
        VARCHAR ramo
        VARCHAR aseguradora
        DATE fecha_inicio
        DATE fecha_fin
        DECIMAL valor_prima
        VARCHAR estado_gestion "PENDIENTE, EN_PROCESO, RENOVADA, EXPIRADA"
    }

    GESTION {
        INTEGER id PK
        INTEGER poliza_id FK
        TIMESTAMP fecha_registro
        VARCHAR estado_anterior
        VARCHAR estado_nuevo
        TEXT notas
    }
```

### Tabla: `cliente`
* `id` (INTEGER, PK, Auto-increment)
* `nombre` (TEXT, Not Null)
* `documento_identidad` (TEXT, Unique, Not Null)
* `telefono` (TEXT, Not Null)
* `email` (TEXT)

### Tabla: `poliza`
* `id` (INTEGER, PK, Auto-increment)
* `cliente_id` (INTEGER, FK -> `cliente.id`, Not Null)
* `numero_poliza` (TEXT, Unique, Not Null)
* `ramo` (TEXT, Not Null) - *Ej: Autos, Hogar, Salud*
* `aseguradora` (TEXT, Not Null)
* `fecha_inicio` (DATE, Not Null)
* `fecha_fin` (DATE, Not Null)
* `valor_prima` (DECIMAL, Not Null)
* `estado_gestion` (TEXT, Not Null) - *Valores: `PENDIENTE`, `EN_PROCESO`, `RENOVADA`, `NO_RENOVADA`*

### Tabla: `gestion` (Bitácora de Seguimiento)
* `id` (INTEGER, PK, Auto-increment)
* `poliza_id` (INTEGER, FK -> `poliza.id`, Not Null)
* `fecha_registro` (TIMESTAMP, Default Current Timestamp)
* `estado_anterior` (TEXT)
* `estado_nuevo` (TEXT, Not Null)
* `notas` (TEXT)

---

## 6. API Endpoints (Contrato REST)

Todos los endpoints manejarán JSON como tipo de contenido.

### 6.1. Obtener Cartera del Dashboard (Con cálculo de criticidad)
* **Endpoint:** `GET /api/polizas/dashboard`
* **Query Params (Opcionales):** `estado_gestion`, `prioridad`
* **Respuesta (200 OK):**
```json
[
  {
    "id": 101,
    "cliente": {
      "id": 1,
      "nombre": "Carlos Mendoza",
      "telefono": "+57 312 456 7890"
    },
    "numeroPoliza": "AUT-99823",
    "ramo": "Autos",
    "aseguradora": "Seguros Bolívar",
    "fechaFin": "2026-05-15",
    "diasRestantesGracia": 12,
    "estadoRegulatorio": "VENCIDA_EN_GRACIA",
    "prioridad": "ALTA",
    "estadoGestion": "PENDIENTE"
  }
]
```

### 6.2. Registrar Nota y Actualizar Estado de Gestión
* **Endpoint:** `PATCH /api/polizas/{id}/gestion`
* **Cuerpo de Petición:**
```json
{
  "nuevoEstado": "EN_PROCESO",
  "notas": "Se llamó al cliente. Pide que lo llame el viernes a las 3:00 PM porque está de viaje."
}
```
* **Respuesta (200 OK):** Póliza con el estado actualizado e inserción en la tabla de bitácora `gestion`.

### 6.3. Procesar Renovación
* **Endpoint:** `POST /api/polizas/{id}/renovar`
* **Cuerpo de Petición:**
```json
{
  "numeroPoliza": "AUT-99823-REV",
  "fechaInicio": "2026-05-16",
  "fechaFin": "2027-05-16",
  "valorPrima": 1250000.00
}
```
* **Respuesta (201 Created):** Retorna el nuevo objeto `Poliza` creado y el anterior actualizado a `RENOVADA`.

---

## 7. Trade-offs Considerados

### Cálculo Dinámico vs. Campos Calculados en Base de Datos
* **Aproximación A:** Calcular `diasRestantesGracia` y `estadoRegulatorio` en la consulta SQL/Java usando `LocalDate.now()`.
* **Aproximación B:** Tener un proceso cron nocturno que actualice una columna `prioridad` en la tabla `poliza`.
* **Decisión:** **Aproximación A**. Dado que el volumen de datos es bajo (280 clientes, < 1000 pólizas estimadas), calcular dinámicamente en el Backend previene inconsistencias si la aplicación se suspende o si se realizan pruebas simulando fechas del sistema diferentes. Es limpio y garantiza tiempo real absoluto.

### Persistencia: SQLite vs H2 In-Memory
* **Decisión:** **SQLite**. Aunque H2 es muy común en pruebas de Spring Boot, SQLite genera un archivo físico persistente en el disco local (`agentemotor.db`), lo que le permite al evaluador cerrar el servidor backend, volverlo a encender y comprobar que los datos y las notas ingresadas por María no se perdieron.

### UI: Una sola pantalla densa vs. Multi-page Routing
* **Decisión:** **Una sola pantalla densa**. María está acostumbrada a la velocidad de Excel. Obligarla a navegar entre pantallas para ver el cliente, luego la póliza y luego las notas añade clics innecesarios. Una interfaz de una sola vista con un panel lateral (Drawer) de detalles y formulario de gestión mantiene la metáfora de velocidad y control del Excel.
