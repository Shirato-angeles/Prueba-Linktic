# ETAPA 1: Compilación (Maven + Java 17)
FROM maven:3.8.4-openjdk-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# Aquí es donde ocurre la magia de la compilación
RUN mvn clean package -DskipTests

# ETAPA 2: Ejecución (Solo Java para que sea ligero)
FROM eclipse-temurin:17-jdk-alpine
WORKDIR /app
# Copiamos el archivo generado en la etapa anterior (buscamos el .jar que termine en .jar)
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8081
ENTRYPOINT ["java", "-jar", "app.jar"]