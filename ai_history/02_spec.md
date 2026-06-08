# Fase 02: Redacción de Especificaciones Técnicas (spec.md)

Esta fase documenta el proceso de formalización del contrato del sistema y las reglas de negocio en el spec.md.

---

## 1. Prompt Enviado por el Usuario
El usuario solicitó estructurar el `spec.md` con las secciones de entendimiento del problema, alcances, supuestos, flujos, modelo de datos relacional, endpoints REST y trade-offs considerados, con un enfoque directo para ingenieros.

---

## 2. Respuesta Recibida de la IA
Se redactó el archivo `spec.md` definiendo las bases de la aplicación:
1. **Regla de Ventana Crítica de 30 días:**
   * **Vencida en Gracia:** `Fecha Vencimiento + 1` a `Fecha Vencimiento + 30`. Color Naranja.
   * **Expirada/Fuera de Ventana:** `> Fecha Vencimiento + 30`. Color Rojo.
2. **Modelo Relacional SQLite:**
   * Tabla `cliente` (id, nombre, documento_identidad, telefono, email).
   * Tabla `poliza` (id, cliente_id, numero_poliza, ramo, aseguradora, fecha_inicio, fecha_fin, valor_prima, estado_gestion).
   * Tabla `gestion` (id, poliza_id, fecha_registro, estado_anterior, estado_nuevo, notas).
3. **Endpoints de la API:**
   * `GET /api/polizas/dashboard`
   * `PATCH /api/polizas/{id}/gestion`
   * `POST /api/polizas/{id}/renovar`

---

## 3. Decisiones Tomadas y Justificación
1. **Modelar una bitácora histórica (`gestion`):** Inicialmente se pensaba solo en actualizar una columna de estado en la póliza. Se decidió estructurar la tabla `gestion` para llevar un historial de todas las llamadas de María. Esto le permite ver qué se habló en llamadas previas de seguimiento, evitando el olvido de acuerdos.
2. **Transaccionalidad en Renovación:** Se definió que el endpoint de renovación (`POST /api/polizas/{id}/renovar`) debe ser atómico en el backend. En lugar de simplemente cambiar fechas a la póliza original, esta se marca como `RENOVADA` y se crea una nueva póliza `VIGENTE`. Esto preserva el histórico de pólizas de años anteriores para análisis de retención e historial del cliente.
3. **Contratos JSON estrictos:** Se fijaron ejemplos de payloads JSON para los endpoints antes de programar, asegurando que el frontend y el backend tuvieran un contrato unificado desde el inicio.
