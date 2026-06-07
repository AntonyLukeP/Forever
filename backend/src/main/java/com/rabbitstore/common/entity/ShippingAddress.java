package com.rabbitstore.common.entity;

import jakarta.persistence.Embeddable;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Embeddable
public class ShippingAddress {

    private String firstName;

    private String lastName;

    private String address;

    private String city;

    private String postalCode;

    private String country;

    private String phone;

}
