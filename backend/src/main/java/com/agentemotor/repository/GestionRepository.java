package com.agentemotor.repository;

import com.agentemotor.model.Gestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GestionRepository extends JpaRepository<Gestion, Long> {
    List<Gestion> findByPolizaIdOrderByFechaRegistroDesc(Long polizaId);
}
