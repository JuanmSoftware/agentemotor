# Problema 1: Antipatrón N+1 en Bucle Secuencial

* **Línea/función afectada:** Bucle `for policy in expired:` (Líneas 22 a 42 de la función `list_expired_policies`).
* **Qué está mal técnicamente:** Para cada póliza vencida encontrada, el código realiza dos consultas SQL adicionales de forma secuencial (`SELECT name, phone FROM clients...` y `SELECT COUNT(*)...`). Si un asesor como María tiene 280 pólizas, la API realiza `1 + (280 * 2) = 561` viajes de ida y vuelta (round-trips) a la base de datos para responder a una única petición HTTP.
* **Impacto real en producción:** A la escala de Agentemotor (500+ intermediarios concurrentes iniciando su jornada), la concurrencia saturará el disco por lecturas secuenciales bloqueantes. Dado que SQLite maneja bloqueos a nivel de base de datos entera en escrituras y tiene concurrencia limitada de lectura, este endpoint generará latencias de varios segundos, timeouts (`504 Gateway Timeout`) y errores de base de datos bloqueada (`sqlite3.OperationalError: database is locked`).
* **Qué le pasa a María:** Su dashboard diario se quedará congelado cargando. En las mañanas (hora pico de gestión), la plataforma fallará recurrentemente, impidiéndole ver su lista de contactos y provocando que no pueda realizar las llamadas críticas a tiempo, aumentando el churn de clientes.
* **Cómo lo arreglarías:** Consolidar toda la información en una única consulta utilizando sentencias `JOIN` y `GROUP BY` de SQL, lo cual reduce drásticamente la latencia y la carga de CPU:

```python
@app.route('/advisors/<advisor_id>/expired-policies', methods=['GET'])
def list_expired_policies(advisor_id):
    """Lista las pólizas vencidas con una única consulta optimizada (Anti-N+1)."""
    today = datetime.now().date()
    
    query = """
        SELECT 
            p.id, 
            p.insurer, 
            p.expiration_date, 
            p.status,
            c.name AS client_name, 
            c.phone AS client_phone,
            COUNT(ca.id) AS contact_attempts
        FROM policies p
        INNER JOIN clients c ON p.client_id = c.id
        LEFT JOIN contact_attempts ca ON p.id = ca.policy_id
        WHERE p.advisor_id = ? AND p.expiration_date < ?
        GROUP BY p.id
    """
    
    with sqlite3.connect(DB) as conn:
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute(query, (advisor_id, today))
        expired = cursor.fetchall()
        
    result = []
    for row in expired:
        exp_date = datetime.strptime(row['expiration_date'], '%Y-%m-%d').date()
        days_overdue = (today - exp_date).days
        priority = 'urgent' if days_overdue > 7 else 'normal'
        
        result.append({
            'policy_id': row['id'],
            'client_name': row['client_name'],
            'client_phone': row['client_phone'],
            'insurer': row['insurer'],
            'expiration_date': row['expiration_date'],
            'days_overdue': days_overdue,
            'contact_attempts': row['contact_attempts'],
            'priority': priority,
            'recommended_action': 'Contactar urgentemente para evitar pérdida del cliente'
        })
        
    return jsonify(result), 200
```

---

# Problema 2: Fuga de recursos por conexiones no liberadas (Connection Leak)

* **Línea/función afectada:** `conn = sqlite3.connect(DB)` (Línea 11 de la función `list_expired_policies`).
* **Qué está mal técnicamente:** El script abre conexiones a la base de datos de manera explícita pero nunca las cierra (`conn.close()`), ni tampoco utiliza un context manager (`with`) para garantizar la liberación de los descriptores de archivos del sistema operativo en caso de que ocurran excepciones en la conversión de fechas o durante el parseo.
* **Impacto real en producción:** Cada vez que un intermediario consulta el dashboard, se abre una conexión que queda en el limbo de memoria hasta que el Garbage Collector de Python la recolecte. Bajo la carga de 1.8 millones de cotizaciones, el sistema operativo agotará rápidamente los descriptores de archivos disponibles, arrojando excepciones críticas de tipo `OSError: [Errno 24] Too many open files`. El servidor web (Gunicorn/uWSGI) dejará de responder a cualquier petición entrante y se caerá por completo.
* **Qué le pasa a María:** La aplicación web completa de Agentemotor dejará de funcionar para ella y todos sus colegas a nivel nacional, dejándola completamente desconectada en frío de su operación diaria de cotizaciones y renovaciones.
* **Cómo lo arreglarías:** Utilizar la instrucción `with` de Python como Context Manager. Esto asegura que la conexión SQL se cierre de forma segura e inmediata al salir del bloque, incluso si ocurre un error dentro de la función:

```python
@app.route('/advisors/<advisor_id>/expired-policies', methods=['GET'])
def list_expired_policies(advisor_id):
    # Usar 'with' garantiza el cierre de la conexión al finalizar el bloque
    with sqlite3.connect(DB) as conn:
        cursor = conn.cursor()
        today = datetime.now().date()
        cursor.execute(
            "SELECT id, client_id, insurer, expiration_date, status "
            "FROM policies WHERE advisor_id = ? AND expiration_date < ?",
            (advisor_id, today)
        )
        expired = cursor.fetchall()
        
        # El resto del procesamiento se realiza de forma segura...
```

---

# Lo que este código no sabe del negocio

El código ignora por completo el impacto del Periodo de Gracia Regulatorio de 30 días en el mercado asegurador colombiano (definido por el Código de Comercio y la Superintendencia Financiera).

### La Regla Regulatoria Colombiana Omitida:
En Colombia, cuando una póliza se vence, el intermediario que la colocó originalmente dispone de una **ventana exclusiva de 30 días calendario** para renovarla. Durante estos 30 días, el intermediario mantiene la propiedad del historial de no reclamación del cliente (lo que permite mantener descuentos por buena siniestralidad).
* **Pasados los 30 días (Día 31 en adelante):** La póliza pierde su condición de "Renovación Directa con Historial". Pasa a ser tratada legalmente como **Negocio Nuevo**. En este instante, se rompe la exclusividad del intermediario y el cliente queda expuesto a que cualquier otra aseguradora o asesor del mercado cotice la póliza desde cero compitiendo en igualdad de condiciones tarifarias.

### Cómo afecta esto directamente a María:
El código clasifica como urgente cualquier póliza vencida hace más de 7 días (`priority = 'urgent' if days_overdue > 7 else 'normal'`).

1. **Falso sentido de urgencia tardía:** Si una póliza tiene 35 días de vencida, el código la catalogará como urgente. Sin embargo, comercialmente esa póliza ya está perdida (María ya no tiene la exclusividad regulatoria ni el historial de descuentos preferenciales). María gastará valioso tiempo llamando a un cliente donde ya compite en desventaja frente a otros intermediarios.
2. **Desprotección del periodo crítico de gracia:** Si una póliza tiene 28 días de vencida (a sólo 48 horas de que expire su ventana de exclusividad regulatoria), se categoriza bajo el mismo filtro genérico que una póliza perdida de 60 días de vencida. Peor aún, una póliza con 5 días de vencida se clasifica como normal, desaprovechando los mejores días de la ventana dorada de retención regulatoria.
3. **Falta de acción recomendada real:** El endpoint envía un estático "Contactar urgentemente para evitar pérdida del cliente". No distingue si María aún puede rescatar la póliza bajo renovación preferencial (días 1 a 30) o si debe iniciar un proceso comercial de cotización competitiva agresiva desde cero (día 31 en adelante).
