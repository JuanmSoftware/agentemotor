package com.agentemotor.controller;

import com.agentemotor.dto.GestionRequestDTO;
import com.agentemotor.dto.PolizaDashboardDTO;
import com.agentemotor.dto.RenovacionRequestDTO;
import com.agentemotor.model.Gestion;
import com.agentemotor.model.Poliza;
import com.agentemotor.service.PolizaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/polizas")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:5173}")
public class PolizaController {

    private final PolizaService polizaService;

    public PolizaController(PolizaService polizaService) {
        this.polizaService = polizaService;
    }

    /**
     * Retorna la lista de pólizas del dashboard con cálculo de prioridades y ordenadas por urgencia.
     */
    @GetMapping("/dashboard")
    public ResponseEntity<List<PolizaDashboardDTO>> getDashboard() {
        List<PolizaDashboardDTO> dashboard = polizaService.getPolizasDashboard();
        return ResponseEntity.ok(dashboard);
    }

    /**
     * Actualiza el estado de gestión de la póliza y registra una nueva interacción (llamada/nota).
     */
    @PatchMapping("/{id}/gestion")
    public ResponseEntity<Poliza> actualizarGestion(
            @PathVariable Long id,
            @RequestBody GestionRequestDTO request) {
        Poliza polizaActualizada = polizaService.actualizarGestion(id, request.nuevoEstado(), request.notas());
        return ResponseEntity.ok(polizaActualizada);
    }

    /**
     * Procesa la renovación de una póliza, crea un registro de historial y genera una nueva póliza activa.
     */
    @PostMapping("/{id}/renovar")
    public ResponseEntity<Poliza> renovarPoliza(
            @PathVariable Long id,
            @RequestBody RenovacionRequestDTO request) {
        Poliza nuevaPoliza = polizaService.renovarPoliza(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(nuevaPoliza);
    }

    /**
     * Obtiene el historial completo de gestiones para una póliza determinada.
     */
    @GetMapping("/{id}/gestiones")
    public ResponseEntity<List<Gestion>> getGestiones(@PathVariable Long id) {
        List<Gestion> gestiones = polizaService.getGestionesPorPoliza(id);
        return ResponseEntity.ok(gestiones);
    }
}
