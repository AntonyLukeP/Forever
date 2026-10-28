package com.rabbitstore.payment.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class RazorpayVerifyRequest {
    private UUID checkoutId;
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
}

