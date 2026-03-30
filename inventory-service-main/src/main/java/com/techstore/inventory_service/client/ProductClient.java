package com.techstore.inventory_service.client;

import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient; // <--- ESTA ES LA LÍNEA CLAVE
import java.util.UUID;

@Component
public class ProductClient {

    private final WebClient webClient;

    public ProductClient(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.baseUrl("http://products-service:8080").build();
    }

    public boolean verifyProductExists(UUID productId) {
        try {
            return Boolean.TRUE.equals(this.webClient.get()
                    .uri("/api/products/exists/{id}", productId)
                    .retrieve()
                    .bodyToMono(Boolean.class)
                    .block());
        } catch (Exception e) {
            return false;
        }
    }
}