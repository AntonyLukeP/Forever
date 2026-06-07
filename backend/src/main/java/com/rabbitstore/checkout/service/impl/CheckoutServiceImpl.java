package com.rabbitstore.checkout.service.impl;

import com.rabbitstore.cart.repository.CartRepository;
import com.rabbitstore.checkout.dto.CheckoutResponse;
import com.rabbitstore.checkout.dto.CreateCheckoutRequest;
import com.rabbitstore.checkout.entity.Checkout;
import com.rabbitstore.checkout.repository.CheckoutRepository;
import com.rabbitstore.checkout.service.CheckoutService;
import com.rabbitstore.common.enums.PaymentStatus;
import com.rabbitstore.order.repository.OrderRepository;
import com.rabbitstore.product.entity.Product;
import com.rabbitstore.product.repository.ProductRepository;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import jakarta.transaction.Transactional;

import java.util.UUID;

public class CheckoutServiceImpl implements CheckoutService {

    private final CheckoutRepository checkoutRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;

    @Override
    @Transactional
    public CheckoutResponse createCheckout(CreateCheckoutRequest request, UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(()->
                new RuntimeException("User nor found"));

        Checkout checkout = Checkout.builder()
                .user(user)
                .shippingAddress(request.getShippingAddress())
                .paymentDetails(request.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .totalPrice(request.getTotalPrice())
                .build();

        request.getCheckoutItems()
                .forEach(itemRequest ->
                {
                    Product product = productRepository.findById(
                            itemRequest.getProductId()
                    ).orElseThrow( ()->
                            new RuntimeException("Product not found")
                    );

                    if(product.getStock()<itemRequest.getQuantity()){
                        throw  new RuntimeException("insufficient stock for"+product.getName());
                    }

                });
    }

    @Override
    public CheckoutResponse updatePayment(UUID checkoutId, String paymentDetails) {
        return null;
    }

    @Override
    public void finalizeCheckout(UUID checkoutId) {

    }
}
