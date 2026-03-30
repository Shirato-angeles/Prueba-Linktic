package com.techstore.inventory_service.controller;

import com.techstore.inventory_service.model.Sale;
import com.techstore.inventory_service.service.PurchaseService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/purchases")
public class PurchaseController {
    private final PurchaseService purchaseService;

    public PurchaseController(PurchaseService ps) {
        this.purchaseService = ps;
    }

   @PostMapping
@ResponseStatus(HttpStatus.CREATED)
public Sale createPurchase(
        @RequestBody PurchaseRequest request,
        @RequestHeader("Idempotency-Key") String key) { 
    // En los records se accede sin el "get"
    return purchaseService.processPurchase(request.productId(), request.quantity());
}
}

// DTO simple para el request [cite: 29, 59]
record PurchaseRequest(UUID productId, Integer quantity) {}