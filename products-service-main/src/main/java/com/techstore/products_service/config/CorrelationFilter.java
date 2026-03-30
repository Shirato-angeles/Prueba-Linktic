package com.techstore.products_service.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.MDC;
import org.springframework.stereotype.Component;
import org.springframework.core.annotation.Order;
import java.io.IOException;
import java.util.UUID;

@Component
@Order(1) // Asegura que este filtro sea lo primero que se ejecute
public class CorrelationFilter implements Filter {

    // Nombre del Header estándar para trazabilidad
    private static final String CORRELATION_ID_HEADER = "X-Correlation-Id";

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) 
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        // 1. Intentamos obtener el ID si ya viene de otro servicio (o del frontend)
        String correlationId = httpRequest.getHeader(CORRELATION_ID_HEADER);

        // 2. Si no existe (es la primera vez), lo creamos nosotros
        if (correlationId == null || correlationId.isEmpty()) {
            correlationId = UUID.randomUUID().toString();
        }

        // 3. ¡LO MÁS IMPORTANTE!: El MDC (Mapped Diagnostic Context)
        // Esto "pega" el ID a todos los logs de este hilo de ejecución
        MDC.put("correlationId", correlationId);

        // 4. Lo devolvemos en la respuesta para que el frontend también lo tenga
        httpResponse.setHeader(CORRELATION_ID_HEADER, correlationId);

        try {
            chain.doFilter(request, response);
        } finally {
            // 5. Al terminar la petición, limpiamos para evitar fugas de memoria
            MDC.remove("correlationId");
        }
    }
}