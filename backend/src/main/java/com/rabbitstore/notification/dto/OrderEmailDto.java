package com.rabbitstore.notification.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class OrderEmailDto {

    private UUID orderId;
    private String documentNumber;
    private LocalDateTime orderDate;
    private String orderStatus;

    private String customerName;
    private String customerEmail;

    private String paymentMethod;
    private boolean paid;
    private LocalDateTime paidAt;
    private String paymentReference;

    private ShippingInfo shippingAddress;
    private List<OrderItemInfo> items;

    private double subtotal;
    private double shippingCharge;
    private double totalPrice;

    @Getter
    @Builder
    public static class ShippingInfo {
        private String firstName;
        private String lastName;
        private String address;
        private String city;
        private String postalCode;
        private String country;
        private String phone;
    }

    @Getter
    @Builder
    public static class OrderItemInfo {
        private String productName;
        private String productImage;
        private String size;
        private String color;
        private int quantity;
        private double unitPrice;
        private double lineTotal;
    }
}
