package com.rabbitstore.product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductListResponseDto {

    private UUID id;
    private String name;
    private Double price;
    private Integer stock;
    private String sku;
    private String imageUrl;
    private String imageAlt;
}