package com.rabbitstore.checkout.dto;

import com.rabbitstore.common.entity.ShippingAddress;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CreateCheckoutRequest {

    private List<CheckoutItemRequest> checkoutItems;

    private ShippingAddress shippingAddress;

    private String paymentMethod;

    private Double totalPrice;
}