package com.rabbitstore.order.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class OrderItemResponse {

    private String productName;

    private String productImage;

    private Double price;

    private Integer quantity;

    private String size;

    private String color;
}