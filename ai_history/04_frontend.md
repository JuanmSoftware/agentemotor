# Fase 04: Implementación del Frontend (React + Vite)

Esta fase documenta el desarrollo y diseño estético del frontend en React.

---

## 1. Prompt Enviado por el Usuario
> Construye el frontend completo en React + Vite para el sistema de gestión de pólizas de Agentemotor. La aplicación es una Single Page App de una sola pantalla principal.
> Stack: React 18 + Vite + JavaScript (no TypeScript) + CSS modules o Tailwind CSS
> URL del backend: http://localhost:8080
> Lo que debe mostrar la pantalla principal...
> Panel lateral (Drawer o Modal)...
> Requerimientos técnicos...
> 
> [Advertencia adicional]: Cuando genere GestionForm.jsx, verifica que el dropdown de estados no incluya RENOVADA — ese estado solo debe setearse automáticamente desde el backend al ejecutar POST /renovar, no manualmente por María.

---

## 2. Respuesta Recibida de la IA
Se generó el código completo en la carpeta `frontend/`:
1. **`App.jsx` e `App.css`:** Controlador global de estados (`polizas`, `loading`, `error`, `selectedPoliza`) con recargas en background e interfaz en Sleek Dark Mode (Glassmorphism con sombras profundas y desenfoque de fondo).
2. **`Dashboard.jsx` y `Dashboard.css`:** Muestra estadísticas en la parte superior, filtros interactivos y tarjetas de pólizas ordenadas y formateadas con un sistema de semáforos visuales (Rojo Coral, Naranja, Amarillo, Verde). Incluye enlaces telefónicos clickeables `tel:`.
3. **`Drawer.jsx` y `Drawer.css`:** Panel lateral que se desliza suavemente desde la derecha para mostrar detalles del cliente, vigencia de la póliza y una línea de tiempo (timeline) con el historial de llamadas del cliente.
4. **`GestionForm.jsx`:** Formulario de registro de notas. **Excluye explícitamente el estado `RENOVADA`** del select.
5. **`RenovacionForm.jsx`:** Subformulario de renovación que sugiere dinámicamente el nuevo número de póliza, la fecha de inicio (+1 día del vencimiento anterior), la fecha fin (+1 año) y el valor de la prima original.

---

## 3. Decisiones Tomadas y Justificación
1. **Exclusión estricta de RENOVADA en el Dropdown:** En línea con la advertencia del usuario, se eliminó la opción `RENOVADA` del select de gestiones en [GestionForm.jsx](file:///c:/Users/Juan/Desktop/agentemotor/frontend/src/components/GestionForm.jsx). Los únicos estados permitidos para seleccionar son `PENDIENTE`, `EN_PROCESO` y `NO_RENOVADA`. Esto asegura que el estado de renovación solo se asigne si el asesor completa exitosamente el formulario de renovación con los datos de la póliza futura.
2. **Sugerencias de Fechas Inteligentes:** En [RenovacionForm.jsx](file:///c:/Users/Juan/Desktop/agentemotor/frontend/src/components/RenovacionForm.jsx) se implementaron defaults calculados:
   * `fechaInicio` = `fechaFinOriginal + 1 día`
   * `fechaFin` = `fechaInicio + 1 año - 1 día`
   * Esto reduce la fricción en el teclado de María, ya que la gran mayoría de renovaciones en Colombia conservan el ciclo anual continuo.
3. **Refresco silencioso en background:** Tras registrar una gestión o renovación, el dashboard invoca `cargarPolizas(false)`. Esto actualiza la lista de pólizas en segundo plano sin interrumpir la interfaz del usuario con un spinner intrusivo de pantalla completa, manteniendo una experiencia fluida y reactiva.
4. **Validaciones en el Cliente:** Se agregaron validaciones de formulario completas (números de pólizas no vacíos, primas mayores a cero, fechas coherentes y notas obligatorias) antes de enviar peticiones al backend para ahorrar ancho de banda y mitigar errores.
