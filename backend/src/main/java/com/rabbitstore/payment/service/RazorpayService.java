package com.rabbitstore.payment.service;

import com.rabbitstore.checkout.entity.Checkout;
import com.rabbitstore.checkout.repository.CheckoutRepository;
import com.rabbitstore.common.enums.PaymentStatus;
import com.rabbitstore.payment.dto.RazorpayOrderRequest;
import com.rabbitstore.payment.dto.RazorpayOrderResponse;
import com.rabbitstore.payment.dto.RazorpayVerifyRequest;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RazorpayService {

    private final RazorpayClient razorpayClient;
    private final CheckoutRepository checkoutRepository;

    @Value("${razorpay.api.key}")
    private String apiKey;

    @Value("${razorpay.api.secret}")
    private String apiSecret;

    /**
     * Creates a Razorpay order for the given checkout.
     * Amount is received in rupees and converted to paise (×100).
     */
    public RazorpayOrderResponse createOrder(RazorpayOrderRequest req) throws RazorpayException {
        // Razorpay requires amount in smallest currency unit (paise for INR)
        int amountInPaise = (int) Math.round(req.getAmount() * 100);

        JSONObject options = new JSONObject();
        options.put("amount", amountInPaise);
        options.put("currency", req.getCurrency() != null ? req.getCurrency() : "INR");
        options.put("receipt", "checkout_" + req.getCheckoutId());
        options.put("payment_capture", 1); // auto-capture

        Order order = razorpayClient.orders.create(options);

        return RazorpayOrderResponse.builder()
                .razorpayOrderId(order.get("id"))
                .amount(req.getAmount())
                .currency(order.get("currency"))
                .key(apiKey)
                .build();
    }

    /**
     * Verifies the Razorpay payment signature using HMAC-SHA256.
     * If valid, marks the checkout as PAID and stores the payment ID.
     * Returns true if signature is valid.
     */
    public boolean verifyAndMarkPaid(RazorpayVerifyRequest req) throws RazorpayException {
        // Signature payload: razorpay_order_id + "|" + razorpay_payment_id
        String payload = req.getRazorpayOrderId() + "|" + req.getRazorpayPaymentId();

        boolean valid = Utils.verifyPaymentSignature(
                new JSONObject()
                        .put("razorpay_order_id", req.getRazorpayOrderId())
                        .put("razorpay_payment_id", req.getRazorpayPaymentId())
                        .put("razorpay_signature", req.getRazorpaySignature()),
                apiSecret
        );

        if (valid) {
            Checkout checkout = checkoutRepository.findById(req.getCheckoutId())
                    .orElseThrow(() -> new RuntimeException("Checkout not found"));
            checkout.setPaymentStatus(PaymentStatus.PAID);
            checkout.setPaymentDetails(
                    "razorpay_payment_id=" + req.getRazorpayPaymentId()
                    + ";razorpay_order_id=" + req.getRazorpayOrderId()
            );
            checkoutRepository.save(checkout);
        }

        return valid;
    }
}

