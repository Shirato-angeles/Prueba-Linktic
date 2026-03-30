package com.techstore.products_service.controller;

import com.techstore.products_service.dto.UserProfileDTO; // Importa el que acabas de crear
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class AuthController {

    @GetMapping("/profile")
    public UserProfileDTO getProfile() {
        // Devolvemos datos de prueba para que Nuxt "crea" que estamos logueados
        return new UserProfileDTO(
            "12345",
            "miguel@techstore.com",
            "Miguel Desarrollador",
            "Calle 100",
            "Bogotá",
            "110111",
            "3001234567",
            "admin"
        );
    }
}