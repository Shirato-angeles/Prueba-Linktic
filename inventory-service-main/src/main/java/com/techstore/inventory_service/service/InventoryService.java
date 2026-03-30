package com.techstore.inventory_service.service;

import com.techstore.inventory_service.repository.InventoryRepository;
import com.techstore.inventory_service.model.Inventory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.orm.ObjectOptimisticLockingFailureException;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class InventoryService {

    private static final Logger logger = LoggerFactory.getLogger(InventoryService.class);

    @Autowired
    private InventoryRepository inventoryRepository;

    // En un entorno real, esto iría en Redis o una tabla de la DB para ser persistente
    private final Set<String> processedRequests = new HashSet<>();

    public int getCurrentStock(UUID productId) {
        return inventoryRepository.findByProductId(productId)
                .map(Inventory::getAvailable)
                .orElse(0);
    }

    /**
     * Procesa el descuento de stock con Idempotencia y Concurrencia Optimista.
     * @param items Lista de productos y cantidades
     * @param idempotencyKey Clave única enviada por el frontend/gateway
     */
    @Transactional
    public void processStockDecrease(List<Map<String, Object>> items, String idempotencyKey) {
        // 1. Validar Idempotencia 
        if (idempotencyKey != null && processedRequests.contains(idempotencyKey)) {
            logger.info("Inventory Changed: Retornando éxito para petición duplicada (Idempotencia) ID: {}", idempotencyKey); // 
            return;
        }

        try {
            for (Map<String, Object> item : items) {
                UUID productId = UUID.fromString(item.get("productId").toString());
                Integer quantityToBuy = Integer.parseInt(item.get("quantity").toString());

                Inventory inventory = inventoryRepository.findByProductId(productId)
                    .orElseThrow(() -> new RuntimeException("404_NOT_FOUND: Producto " + productId)); // [cite: 30]

                if (inventory.getAvailable() < quantityToBuy) {
                    throw new RuntimeException("422_UNPROCESSABLE_ENTITY: Stock insuficiente para " + productId); // [cite: 62, 104]
                }

                // Descuento de stock [cite: 63]
                int oldStock = inventory.getAvailable();
                inventory.setAvailable(oldStock - quantityToBuy);
                
                inventoryRepository.save(inventory);

                // Logs estructurados para observabilidad [cite: 25, 67]
                logger.info("Inventory Changed: Product={}, Old={}, New={}, CorrelationId={}", 
                            productId, oldStock, inventory.getAvailable(), idempotencyKey);
            }

            // Registrar la llave como procesada con éxito
            if (idempotencyKey != null) processedRequests.add(idempotencyKey);

        } catch (ObjectOptimisticLockingFailureException e) {
            // Manejo de concurrencia obligatoria [cite: 70, 71]
            logger.error("Conflict detected: concurrent purchase attempt failed for key {}", idempotencyKey);
            throw new RuntimeException("409_CONFLICT: El inventario fue actualizado por otra transacción."); // [cite: 47]
        }
    }
}