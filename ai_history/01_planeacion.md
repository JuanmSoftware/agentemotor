# Fase 01: Planeación de Arquitectura e Inicio del Proyecto

Esta fase documenta el análisis y la toma de decisiones iniciales antes de estructurar el código de Agentemotor.

---

## 1. Prompt Enviado por el Usuario
> Voy a construir una prueba técnica para Agentemotor, una InsurTech B2B colombiana. Antes de escribir una línea de código necesito redactar un spec.md sólido.
> Contexto del problema:
> María es una asesora de seguros con 280 clientes activos. Hoy gestiona todo en Excel: filtra pólizas que vencen, llama cliente por cliente, marca una columna "gestionado", y actualiza fechas de renovación. El problema: pierde 5-10 clientes al mes porque el Excel falla o se le pasa una póliza vencida.
> Contexto regulatorio crítico:
> En Colombia, una póliza vencida puede renovarse por el mismo intermediario dentro de los 30 días siguientes sin perder historial. Pasados esos 30 días, es nueva contratación y el asesor compite con cualquier otro. Esta ventana de 30 días es el eje central del negocio.
> Stack técnico definido:
> * Backend: Java + Spring Boot
> * Frontend: React + Vite
> * Base de datos: SQLite (con Spring Data JPA)
>
> Lo que debo entregar:
> * Backend API REST
> * Frontend: una sola pantalla principal funcional
> * Persistencia SQLite
> * 2-3 tests del caso más crítico
> * spec.md, README.md, code_review.md
>
> Ayúdame a redactar el spec.md...

---

## 2. Respuesta Recibida de la IA
Se propuso un diseño inicial estructurando el archivo `spec.md` con las siguientes secciones críticas de ingeniería:
1. **Entendimiento del problema:** Explicación técnica del churn operativo de María y por qué la regla colombiana de los 30 días es el eje comercial que requiere control de alertas.
2. **Definición de Alcance:**
   * **Dentro:** Backend Spring Boot REST, Frontend SPA denso React (CRM Operativo de una pantalla), Base de datos relacional SQLite y tests de cálculo de gracia.
   * **Fuera:** Autenticación (sesión única en MVP), APIs reales de aseguradoras colombianas (APIs cerradas que exigen VPNs), notificaciones automáticas.
3. **Flujos Principales:** Carga del Dashboard prioritario (Semáforo de criticidad) y flujo de renovación atómica.
4. **Esquema Relacional:** Tablas `cliente`, `poliza` y `gestion` (bitácora histórica).
5. **Endpoints REST:** `/dashboard` (GET), `/gestion` (PATCH), y `/renovar` (POST).
6. **Trade-offs:** Procesamiento dinámico de fechas en Backend vs persistencia estática, y uso de SQLite sobre H2 para persistir los cambios físicamente.

---

## 3. Decisiones Tomadas y Justificación
1. **Estructura Multicarjeta en Workspace:** Dividir físicamente el proyecto en carpetas gemelas `backend/` y `frontend/` en la raíz de `agentemotor/`, permitiendo que el evaluador pueda arrancar de forma aislada o conjunta.
2. **SQLite sobre H2:** H2 destruye los datos al reiniciar el servidor web, impidiendo al evaluador comprobar la persistencia de las notas de María o las nuevas pólizas. SQLite genera el archivo físico `agentemotor.db`, persistiendo el estado a través de reinicios.
3. **Cálculo dinámico del semáforo con `LocalDate.now()`:** Si se persistiera el estado de urgencia en la BD, la información se desincronizaría cada día que pase sin ejecutar tareas programadas (Cron). Calcular dinámicamente en memoria de Spring Boot garantiza el semáforo exacto en tiempo real.
4. **Pantalla única densa con Panel Lateral (Drawer):** María requiere velocidad y control. Un ruteo tradicional multicapa (React Router) rompería su flujo rápido actual de llamadas. Un drawer mantiene el foco operativo en la misma lista sin clics de navegación adicionales.
