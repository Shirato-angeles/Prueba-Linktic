package com.techstore.products_service.exception;

public class SkuAlreadyExistsException extends RuntimeException {
    public SkuAlreadyExistsException(String sku) {
        super("El SKU '" + sku + "' ya existe en el sistema.");
    }
}