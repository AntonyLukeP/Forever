package com.rabbitstore.cart.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class AddToCartRequest {

    private UUID productId;

    private Integer quantity;

    private String size;

    private String color;

    private String guestId;

}
