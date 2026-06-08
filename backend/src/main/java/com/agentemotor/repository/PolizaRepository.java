package com.agentemotor.repository;

import com.agentemotor.model.Poliza;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PolizaRepository extends JpaRepository<Poliza, Long> {
    List<Poliza> findByClienteId(Long clienteId);
    Optional<Poliza> findByNumeroPoliza(String numeroPoliza);
}
