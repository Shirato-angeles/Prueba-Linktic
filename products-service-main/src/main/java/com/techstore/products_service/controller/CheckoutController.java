package com.techstore.products_service.controller;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/checkout")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class CheckoutController {

    private final RestTemplate restTemplate = new RestTemplate();

    @PostMapping
    public ResponseEntity<?> process(@RequestBody Map<String, List<Map<String, Object>>> requestBody) {
        try {
            // Extraemos la lista del objeto {"items": [...]}
            List<Map<String, Object>> items = requestBody.get("items");
            String inventoryUrl = "http://inventory-service:8081/api/v1/inventory/decrease";

            // Configuramos los headers de seguridad
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-API-KEY", "my-secret-api-key-2026");

            // Empaquetamos datos + headers
            HttpEntity<List<Map<String, Object>>> entity = new HttpEntity<>(items, headers);

            // Llamada al microservicio de Inventario
            restTemplate.postForEntity(inventoryUrl, entity, String.class);
            
            // Respuesta de éxito
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("orderId", UUID.randomUUID().toString());
            res.put("message", "Inventario actualizado y orden creada");
            
            return ResponseEntity.ok(res);
            
        } catch (Exception e) {
            Map<String, Object> errorRes = new HashMap<>();
            errorRes.put("success", false);
            errorRes.put("message", "Fallo en comunicación con Inventario: " + e.getMessage());
            return ResponseEntity.status(400).body(errorRes);
        }
    }
}