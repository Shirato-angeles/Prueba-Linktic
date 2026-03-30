package com.techstore.inventory_service.controller;

import com.techstore.inventory_service.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    // Obtener el stock real de un producto específico (Lo que faltaba)
    @GetMapping("/{productId}")
    public ResponseEntity<Integer> getStock(@PathVariable String productId) {
        try {
            UUID id = UUID.fromString(productId);
            int stock = inventoryService.getCurrentStock(id);
            return ResponseEntity.ok(stock);
        } catch (Exception e) {
            // Si hay error o no existe, devolvemos 0 para no romper el front
            return ResponseEntity.ok(0);
        }
    }

    // Endpoint para descontar stock en el Checkout
    @PostMapping("/decrease")
    public ResponseEntity<?> decreaseStock(@RequestBody List<Map<String, Object>> items) {
        try {
            inventoryService.processStockDecrease(items);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}