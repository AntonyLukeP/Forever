package com.rabbitstore.checkout.dto;

import com.rabbitstore.common.enums.PaymentStatus;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class CheckoutResponse {

    private UUID checkoutId;

    private PaymentStatus paymentStatus;

    private Double totalPrice;
}