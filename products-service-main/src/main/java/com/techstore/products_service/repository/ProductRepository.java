package com.techstore.products_service.repository;

import com.techstore.products_service.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {
    
    // Método para validar el SKU duplicado
    boolean existsBySku(String sku);
    
    // Método para buscar por SKU
    Optional<Product> findBySku(String sku);
}