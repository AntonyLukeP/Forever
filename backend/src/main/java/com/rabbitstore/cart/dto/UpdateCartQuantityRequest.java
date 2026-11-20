package com.rabbitstore.cart.dto;

import java.util.UUID;

import com.rabbitstore.cart.enums.QuantityAction;

import lombok.Data;

@Data 
public class UpdateCartQuantityRequest {
    private UUID productId;
    private String size;
    private String color;
    private String guestId;
    private QuantityAction action;
}
