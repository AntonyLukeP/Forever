package com.rabbitstore.admin.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateRoleRequest {
    @NotBlank
    private String role;   // "CUSTOMER" or "ADMIN"
}

