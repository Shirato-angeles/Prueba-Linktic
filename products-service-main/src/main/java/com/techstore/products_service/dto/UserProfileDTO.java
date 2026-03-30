package com.techstore.products_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileDTO {
    private String id;
    private String email;
    private String name;
    private String address;
    private String city;
    private String postalCode;
    private String phoneNumber;
    private String role; // admin, user, etc.
}