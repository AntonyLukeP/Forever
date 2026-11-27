package com.rabbitstore.order.dto;

import com.rabbitstore.common.entity.ShippingAddress;
import com.rabbitstore.common.enums.OrderStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class OrderResponse {

    private UUID orderId;

    private UUID userId;

    private String userName;

    private String userEmail;

    private List<OrderItemResponse> items;

    private ShippingAddress shippingAddress;

    private String paymentMethod;

    private Double totalPrice;

    private Boolean isPaid;

    private LocalDateTime paidAt;

    private OrderStatus status;

    private LocalDateTime createdAt;
}