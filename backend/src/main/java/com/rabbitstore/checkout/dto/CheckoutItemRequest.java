package com.rabbitstore.checkout.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class CheckoutItemRequest {

    private UUID productId;

    private Integer quantity;

    private Double price;

    private String size;

    private String color;
}