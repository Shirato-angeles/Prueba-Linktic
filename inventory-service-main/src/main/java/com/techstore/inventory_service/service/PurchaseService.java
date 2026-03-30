package com.techstore.inventory_service.service;

import com.techstore.inventory_service.model.Inventory;
import com.techstore.inventory_service.model.Sale;
import com.techstore.inventory_service.repository.InventoryRepository;
import com.techstore.inventory_service.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.UUID;

@Service
public class PurchaseService {

    private static final Logger log = LoggerFactory.getLogger(PurchaseService.class);

    private final InventoryRepository inventoryRepository;
    private final SaleRepository saleRepository;

    public PurchaseService(InventoryRepository ir, SaleRepository sr) {
        this.inventoryRepository = ir;
        this.saleRepository = sr;
    }

    @Transactional
    public Sale processPurchase(UUID productId, Integer quantity) {
        // Buscamos el inventario
        Inventory inventory = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado en inventario"));

        // Usamos 'available' que es como lo tienes en el modelo
        if (inventory.getAvailable() < quantity) {
            throw new RuntimeException("Stock insuficiente");
        }

        // Restamos del stock
        inventory.setAvailable(inventory.getAvailable() - quantity);
        inventoryRepository.save(inventory);

        // Creamos el registro de venta
        Sale sale = new Sale();
        sale.setProductId(productId);
        sale.setQuantity(quantity);
        
        log.info("Venta procesada con éxito para el producto: {}", productId);
        return saleRepository.save(sale);
    }
}