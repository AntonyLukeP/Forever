package com.rabbitstore.order.service;

import com.rabbitstore.order.dto.OrderResponse;

import java.util.List;
import java.util.UUID;

public interface OrderService {
    List<OrderResponse> getMyOrders(UUID userId);

    OrderResponse getOrderById(
            UUID orderId,
            UUID userId
    );

    List<OrderResponse> getAllOrders();

    OrderResponse updateOrderStatus(
            UUID orderId,
            String status
    );
}
