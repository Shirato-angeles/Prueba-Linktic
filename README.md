🚀 TechStore: Sistema de Microservicios Resilientes
Este proyecto es una solución de e-commerce de alto rendimiento construida con una arquitectura de microservicios, diseñada para garantizar la consistencia de datos, alta disponibilidad y resiliencia ante fallos de red.

🏗️ Arquitectura del Sistema
El sistema se divide en dos microservicios principales que se comunican de forma asíncrona y segura:

Product Service (Puerto 8080): Gestiona el catálogo, precios y metadatos de los productos. Actúa como el orquestador de la vista de la tienda.

Inventory Service (Puerto 8081): Responsable de la lógica crítica de stock. Implementa mecanismos de seguridad para evitar la sobreventa.

🛠️ Decisiones Técnicas Senior
1. Control de Concurrencia (Optimistic Locking)
Para cumplir con el requisito de evitar stock negativo en compras simultáneas, se implementó Bloqueo Optimista mediante @Version en JPA.

Por qué: A diferencia del bloqueo pesimista, no bloquea las filas de la base de datos, lo que permite una mayor concurrencia. Si dos transacciones intentan descontar el mismo ítem, la segunda fallará con un error 409 Conflict, el cual es capturado y reportado al frontend.

2. Resiliencia con Resilience4j
La comunicación entre servicios integra un patrón de Circuit Breaker y Retry.

Circuit Breaker: Si el servicio de inventario experimenta latencia o caídas, el servicio de productos "abre el circuito" para evitar que los hilos de ejecución se bloqueen, devolviendo un estado de degradación controlado.

Retry: Se configuraron reintentos automáticos para fallos transitorios de red antes de marcar una operación como fallida.

3. Idempotencia y Seguridad Inter-Service
Idempotency-Key: Cada transacción de compra incluye una llave única. El backend valida si esa operación ya fue procesada, evitando cargos duplicados si el usuario reintenta la petición.

API Key Protection: El Inventory Service solo acepta peticiones que incluyan un header X-API-KEY válido, asegurando que solo el Product Service (o servicios autorizados) puedan modificar el stock.

4. Estándar de Comunicación
JSON:API: Todas las respuestas de error y éxito siguen el estándar JSON:API, facilitando la integración con el frontend y cumpliendo con la normativa de la prueba.

🚀 Guía de Inicio Rápido
Requisitos previos
Docker y Docker Compose.

Node.js (para desarrollo local del frontend).

Despliegue con Docker
Desde la raíz del proyecto, ejecuta:

----------------------------------------------------------------------

docker-compose up -d --build

----------------------------------------------------------------------

Esto levantará:

PostgreSQL (Base de datos persistente).

Products Service (Java Spring Boot).

Inventory Service (Java Spring Boot).

Frontend (Nuxt 3).

Acceso a la aplicación
Tienda (Frontend): http://localhost:3000

 para ejecutar el front instalar dependencias 

 yarn 

 yarn run dev

 ----------------------------------------------------------------------

 🧪 Pruebas y Calidad
Backend: Se incluye una suite de pruebas con JUnit 5 y Mockito, cubriendo los flujos críticos de descuento de stock y manejo de excepciones (75%+ cobertura).

Frontend: Uso de Pinia para la gestión de estado global y manejo reactivo de errores de API.

Se puso especial énfasis en la observabilidad, implementando un Correlation-ID que viaja en los logs de ambos servicios para permitir una trazabilidad completa de cada orden de compra.