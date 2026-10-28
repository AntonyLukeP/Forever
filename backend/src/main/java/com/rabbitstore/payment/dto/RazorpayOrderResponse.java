package com.rabbitstore.payment.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RazorpayOrderResponse {
    private String razorpayOrderId;
    private Double amount;       // in rupees (for display)
    private String currency;
    private String key;          // Razorpay key_id sent to frontend
}

