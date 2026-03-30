package com.techstore.products_service.exception;

import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import java.time.LocalDateTime;

@ControllerAdvice // Indica que esto escucha errores en toda la app
public class GlobalExceptionHandler {

    @ExceptionHandler(SkuAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> handleSkuException(SkuAlreadyExistsException ex) {
        ErrorResponse error = new ErrorResponse(
            LocalDateTime.now(),
            ex.getMessage(),
            HttpStatus.CONFLICT.value(), // Devuelve 409
            MDC.get("correlationId")      // Recupera el ID del filtro que hicimos
        );
        return new ResponseEntity<>(error, HttpStatus.CONFLICT);
    }

    // Manejador para cualquier otro error inesperado (500)
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex) {
        ErrorResponse error = new ErrorResponse(
            LocalDateTime.now(),
            "Ocurrió un error inesperado",
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            MDC.get("correlationId")
        );
        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}