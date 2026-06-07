package com.rabbitstore.checkout.service;

import com.rabbitstore.checkout.dto.CheckoutResponse;
import com.rabbitstore.checkout.dto.CreateCheckoutRequest;
import com.rabbitstore.checkout.entity.Checkout;

import java.util.UUID;

public interface CheckoutService {

    CheckoutResponse createCheckout(
            CreateCheckoutRequest request,
            UUID userId
    );

    CheckoutResponse updatePayment(
            UUID checkoutId,
            String paymentDetails
    );

    void finalizeCheckout(UUID checkoutId);
}
