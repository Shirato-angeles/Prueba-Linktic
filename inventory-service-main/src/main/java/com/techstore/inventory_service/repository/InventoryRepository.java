package com.techstore.inventory_service.repository;

import com.techstore.inventory_service.model.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    
    // ESTA ES LA LÍNEA QUE FALTA:
    Optional<Inventory> findByProductId(UUID productId);
    
}