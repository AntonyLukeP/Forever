package com.rabbitstore.payment.controller;

import com.rabbitstore.payment.dto.RazorpayOrderRequest;
import com.rabbitstore.payment.dto.RazorpayOrderResponse;
import com.rabbitstore.payment.dto.RazorpayVerifyRequest;
import com.rabbitstore.payment.service.RazorpayService;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payments/razorpay")
@RequiredArgsConstructor
public class RazorpayController {

    private final RazorpayService razorpayService;

    /**
     * Step 1 — Frontend calls this to create a Razorpay order.
     * Returns razorpayOrderId, amount, currency, and the public key.
     */
    @PostMapping("/create-order")
    public ResponseEntity<RazorpayOrderResponse> createOrder(
            @RequestBody RazorpayOrderRequest request
    ) throws RazorpayException {
        RazorpayOrderResponse response = razorpayService.createOrder(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Step 2 — Frontend calls this after Razorpay popup succeeds.
     * Verifies the HMAC-SHA256 signature and marks checkout as PAID.
     * Frontend then calls /api/checkout/{id}/finalize to convert to an Order.
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(
            @RequestBody RazorpayVerifyRequest request
    ) throws RazorpayException {
        boolean valid = razorpayService.verifyAndMarkPaid(request);
        if (valid) {
            return ResponseEntity.ok(Map.of("verified", true, "message", "Payment verified successfully"));
        } else {
            return ResponseEntity.badRequest()
                    .body(Map.of("verified", false, "message", "Invalid payment signature"));
        }
    }
}

