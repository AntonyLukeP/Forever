package com.rabbitstore.address.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SavedAddressRequest {

    @NotBlank(message = "Address name is required")
    private String label;

    private String firstName;
    private String lastName;
    private String address;
    private String city;
    private String postalCode;
    private String country;
    private String phone;
}
