package com.techstore.inventory_service.repository;

import com.techstore.inventory_service.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

/**
 * Repositorio para la entidad Sale.
 * JpaRepository ya incluye métodos como save(), findAll(), y findById().
 */
@Repository
public interface SaleRepository extends JpaRepository<Sale, UUID> {
    // No necesitas escribir código aquí para las operaciones básicas (CRUD).
    // Spring Data JPA lo genera automáticamente en tiempo de ejecución.
}