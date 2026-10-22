package com.rabbitstore.product.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ProductPageResponseDto {

    private List<ProductListResponseDto> products;

    private int currentPage;
    private int pageSize;
    private long totalElements;
    private int totalPages;

    private boolean hasNext;
    private boolean hasPrevious;
}