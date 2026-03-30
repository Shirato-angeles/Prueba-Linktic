package com.techstore.inventory_service.config;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.stereotype.Component;
import java.io.IOException;

@Component
public class ApiKeyFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) 
                                    throws ServletException, IOException {
        
        String path = request.getRequestURI();

        // 1. EXCLUIR RUTAS (Para que el navegador y Nuxt puedan entrar)
        if (path.startsWith("/actuator") || path.equals("/api/v1/products")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 2. VALIDAR API KEY PARA EL RESTO
        String apiKey = request.getHeader("X-API-KEY");
        if ("my-secret-api-key-2026".equals(apiKey)) {
            filterChain.doFilter(request, response);
        } else {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.getWriter().write("API Key faltante o invalida");
        }
    }
}