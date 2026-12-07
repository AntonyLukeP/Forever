package com.rabbitstore.address.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class SavedAddressResponse {

    private UUID id;
    private String label;
    private String firstName;
    private String lastName;
    private String address;
    private String city;
    private String postalCode;
    private String country;
    private String phone;
    private LocalDateTime createdAt;
}
