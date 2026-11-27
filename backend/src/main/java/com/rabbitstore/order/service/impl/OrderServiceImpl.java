package com.rabbitstore.order.service.impl;

import com.rabbitstore.common.enums.OrderStatus;
import com.rabbitstore.order.dto.OrderItemResponse;
import com.rabbitstore.order.dto.OrderResponse;
import com.rabbitstore.order.entity.Order;
import com.rabbitstore.order.repository.OrderRepository;
import com.rabbitstore.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;


    @Override
    public List<OrderResponse> getMyOrders(UUID userId) {
        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public OrderResponse getOrderById(UUID orderId, UUID userId) {
        Order order = orderRepository.findById(orderId).orElseThrow(()->
                new RuntimeException("Order not found"));
        if(!order.getUser().getId().equals(userId)){
            throw new RuntimeException("Unauthorized access");
        }
        return mapToResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderByIdForAdmin(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return mapToResponse(order);
    }

    @Override
    public OrderResponse updateOrderStatus(UUID orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Order not found"
                        ));
        order.setStatus(
                OrderStatus.valueOf(status.toUpperCase())
        );
        Order updatedOrder = orderRepository.save(order);
        return mapToResponse(updatedOrder);
    }

    private OrderResponse mapToResponse(Order order) {
        var user = order.getUser();

        return OrderResponse.builder()
                .orderId(order.getId())
                .userId(user != null ? user.getId() : null)
                .userName(user != null ? user.getName() : null)
                .userEmail(user != null ? user.getEmail() : null)
                .items(order.getOrderItems()
                        .stream()
                        .map(item ->
                                OrderItemResponse.builder()
                                        .productName(item.getProductName())
                                        .productImage(item.getProductImage())
                                        .price(item.getPrice())
                                        .quantity(item.getQuantity())
                                        .size(item.getSize())
                                        .color(item.getColor())
                                        .build()
                        ).toList())
                .shippingAddress(order.getShippingAddress())
                .paymentMethod(order.getPaymentMethod())
                .totalPrice(order.getTotalPrice())
                .isPaid(order.getIsPaid())
                .paidAt(order.getPaidAt())
                .status(order.getStatus())
                .createdAt(order.getCreatedAt())
                .build();

    }
}
