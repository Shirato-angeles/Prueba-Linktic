package com.techstore.products_service.service;

import com.techstore.products_service.model.Product;
import com.techstore.products_service.repository.ProductRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.UUID;

@Service
public class ProductService {

    private final ProductRepository repository;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String INVENTORY_SERVICE_URL = "http://inventory-service:8081/api/v1/inventory/";
    private static final String API_KEY = "my-secret-api-key-2026";

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Product save(Product product) {
        if (repository.findBySku(product.getSku()).isPresent()) {
            throw new RuntimeException("409_CONFLICT_SKU"); // Requisito: JSON:API error [cite: 47]
        }
        return repository.save(product);
    }

    public List<Product> findAll() {
        List<Product> products = repository.findAll();
        
        // Aplicamos resiliencia y seguridad a cada consulta de stock
        for (Product product : products) {
            product.setStock(fetchStockWithResilience(product.getId()));
        }
        return products;
    }

    /**
     * Implementación de Resiliencia (Circuit Breaker + Retry) [cite: 22, 75, 76]
     * Si el Inventory Service falla repetidamente, el circuito se abre para proteger el sistema.
     */
    @CircuitBreaker(name = "inventoryService", fallbackMethod = "fallbackStock")
    @Retry(name = "inventoryService")
    public Integer fetchStockWithResilience(UUID productId) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("X-API-KEY", API_KEY); // Seguridad Inter-service 
        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = INVENTORY_SERVICE_URL + productId;
        
        ResponseEntity<Integer> response = restTemplate.exchange(
            url, 
            HttpMethod.GET, 
            entity, 
            Integer.class
        );

        return (response.getBody() != null) ? response.getBody() : 0;
    }

    /**
     * Manejo de degradación (Fallback) [cite: 23, 77]
     * Si el inventario no responde, evitamos que la aplicación falle.
     */
    public Integer fallbackStock(UUID productId, Throwable t) {
        System.err.println("Fallback activado para ID " + productId + ". Razón: " + t.getMessage());
        // Devolvemos un valor por defecto (0 o -1) para indicar stock no disponible temporalmente
        return 0; 
    }
}