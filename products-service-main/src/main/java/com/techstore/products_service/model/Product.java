package com.techstore.products_service.model;



import jakarta.persistence.*;

import jakarta.validation.constraints.Min;

import jakarta.validation.constraints.NotBlank;

import lombok.AllArgsConstructor;

import lombok.Data;

import lombok.NoArgsConstructor;

import java.util.UUID;



@Entity

@Table(name = "products")

@Data

@NoArgsConstructor

@AllArgsConstructor

public class Product {



@Id

@GeneratedValue(strategy = GenerationType.AUTO) // O GenerationType.UUID si usas Hibernate 6+

private UUID id;



@NotBlank(message = "El nombre es obligatorio")

private String name;



@NotBlank(message = "El SKU es obligatorio")

@Column(unique = true) // Importante para la regla de negocio

private String sku;
private String category;    
private String imageUrl;
private Integer stock;

@Min(value = 0, message = "El precio no puede ser negativo")

private Double price;



private String description;

}