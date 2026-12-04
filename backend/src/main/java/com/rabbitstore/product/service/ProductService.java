package com.rabbitstore.product.service;

import com.rabbitstore.product.dto.CreateProductRequest;
import com.rabbitstore.product.dto.ProductFilterRequest;
import com.rabbitstore.product.dto.ProductListResponseDto;
import com.rabbitstore.product.dto.ProductMetadataDto;
import com.rabbitstore.product.dto.ProductPageResponseDto;
import com.rabbitstore.product.dto.ProductResponseDto;
import com.rabbitstore.product.dto.UpdateProductRequest;

import java.util.List;
import java.util.UUID;

public interface ProductService {

    ProductResponseDto createProduct(CreateProductRequest createProductRequest);
    ProductPageResponseDto getAllProducts(ProductFilterRequest filter);
    ProductResponseDto getProductById(UUID productId);
    List<ProductListResponseDto> getSimilarProducts(UUID productId);
    ProductResponseDto getBestSellerProduct();
    ProductResponseDto updateProduct(
        UUID productId,
        UpdateProductRequest request
);
    ProductMetadataDto getProductMetadata();
}
