package com.rabbitstore.payment.dto;

import lombok.Data;

import java.util.UUID;

@Data
public class RazorpayOrderRequest {
    private UUID checkoutId;
    private Double amount;     // in INR (rupees, NOT paise — we convert in service)
    private String currency;   // e.g. "INR"
}

