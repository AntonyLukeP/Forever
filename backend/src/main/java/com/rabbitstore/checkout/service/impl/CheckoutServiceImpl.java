package com.rabbitstore.checkout.service.impl;

import com.rabbitstore.cart.entity.Cart;
import com.rabbitstore.cart.repository.CartRepository;
import com.rabbitstore.checkout.dto.CheckoutResponse;
import com.rabbitstore.checkout.dto.CreateCheckoutRequest;
import com.rabbitstore.checkout.entity.Checkout;
import com.rabbitstore.checkout.entity.CheckoutItem;
import com.rabbitstore.checkout.repository.CheckoutRepository;
import com.rabbitstore.checkout.service.CheckoutService;
import com.rabbitstore.common.enums.OrderStatus;
import com.rabbitstore.common.enums.PaymentStatus;
import com.rabbitstore.notification.event.OrderPlacedEvent;
import com.rabbitstore.order.entity.Order;
import com.rabbitstore.order.entity.OrderItem;
import com.rabbitstore.order.repository.OrderRepository;
import com.rabbitstore.product.entity.Product;
import com.rabbitstore.product.repository.ProductRepository;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CheckoutServiceImpl implements CheckoutService {

    private final CheckoutRepository checkoutRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public CheckoutResponse createCheckout(CreateCheckoutRequest request, UUID userId) {
        User user = userRepository.findById(userId).orElseThrow(() ->
                new RuntimeException("User not found"));

        Checkout checkout = Checkout.builder()
                .user(user)
                .shippingAddress(request.getShippingAddress())
                .paymentMethod(request.getPaymentMethod())   // FIX: was .paymentDetails()
                .paymentStatus(PaymentStatus.PENDING)
                .totalPrice(request.getTotalPrice())
                .build();

        request.getCheckoutItems().forEach(itemRequest -> {
            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));

            if (product.getStock() < itemRequest.getQuantity()) {
                throw new RuntimeException("Insufficient stock for " + product.getName());
            }

            CheckoutItem checkoutItem = CheckoutItem.builder()
                    .checkout(checkout)
                    .product(product)
                    .quantity(itemRequest.getQuantity())
                    .price(itemRequest.getPrice())
                    .size(itemRequest.getSize())
                    .color(itemRequest.getColor())
                    .build();
            checkout.getCheckoutItems().add(checkoutItem);
        });

        Checkout savedCheckout = checkoutRepository.save(checkout);

        return CheckoutResponse.builder()
                .checkoutId(savedCheckout.getId())
                .paymentStatus(savedCheckout.getPaymentStatus())
                .totalPrice(savedCheckout.getTotalPrice())
                .build();
    }

    @Override
    @Transactional
    public CheckoutResponse updatePayment(UUID checkoutId, String paymentDetails) {
        Checkout checkout = checkoutRepository.findById(checkoutId)
                .orElseThrow(() -> new RuntimeException("Checkout not found"));
        checkout.setPaymentStatus(PaymentStatus.PAID);
        checkout.setPaymentDetails(paymentDetails);

        Checkout updatedCheckout = checkoutRepository.save(checkout);
        return CheckoutResponse.builder()
                .checkoutId(updatedCheckout.getId())
                .paymentStatus(updatedCheckout.getPaymentStatus())
                .totalPrice(updatedCheckout.getTotalPrice())
                .build();
    }

    @Override
    @Transactional   // FIX: was missing — caused LazyInitializationException on all lazy relations
    public void finalizeCheckout(UUID checkoutId) {
        if (orderRepository.findByCheckoutId(checkoutId).isPresent()) {
            return;
        }

        Checkout checkout = checkoutRepository.findById(checkoutId)
                .orElseThrow(() -> new RuntimeException("Checkout not found"));

        boolean isCod = isCashOnDelivery(checkout.getPaymentMethod());
        boolean isPaid = checkout.getPaymentStatus() == PaymentStatus.PAID;

        if (!isPaid && !isCod) {
            throw new RuntimeException("Payment not completed");
        }

        // FIX: build orderItems list explicitly — Order.@Builder doesn't initialise it
        //      (Lombok @Builder ignores field initializers without @Builder.Default)
        Order order = Order.builder()
                .user(checkout.getUser())
                .shippingAddress(checkout.getShippingAddress())
                .paymentMethod(checkout.getPaymentMethod())
                .totalPrice(checkout.getTotalPrice())
                .isPaid(isPaid)
                .paidAt(isPaid ? LocalDateTime.now() : null)
                .status(OrderStatus.PROCESSING)
                .checkoutId(checkout.getId())
                .paymentReference(checkout.getPaymentDetails())
                .orderItems(new ArrayList<>())   // FIX: Lombok @Builder ignores initializer
                .build();

        checkout.getCheckoutItems().forEach(checkoutItem -> {
            Product product = checkoutItem.getProduct();

            if (product.getStock() < checkoutItem.getQuantity()) {
                throw new RuntimeException(
                        "Insufficient stock for " + product.getName()
                );
            }

            product.setStock(product.getStock() - checkoutItem.getQuantity());
            productRepository.save(product);

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .productName(product.getName())
                    .productImage(
                            product.getImages().isEmpty()
                                    ? null
                                    : product.getImages().get(0).getUrl()
                    )
                    .price(checkoutItem.getPrice())
                    .quantity(checkoutItem.getQuantity())
                    .size(checkoutItem.getSize())
                    .color(checkoutItem.getColor())
                    .build();

            order.getOrderItems().add(orderItem);
        });

        Order savedOrder = orderRepository.save(order);

        // Clear the user's cart
        Cart cart = cartRepository.findByUserId(checkout.getUser().getId()).orElse(null);
        if (cart != null) {
            cart.getItems().clear();
            cartRepository.save(cart);
        }

        eventPublisher.publishEvent(new OrderPlacedEvent(savedOrder.getId()));
    }

    private boolean isCashOnDelivery(String paymentMethod) {
        if (paymentMethod == null) return false;
        String normalized = paymentMethod.trim();
        return normalized.equalsIgnoreCase("COD")
                || normalized.equalsIgnoreCase("Cash on Delivery");
    }
}
