package com.rabbitstore.product.controller;

import com.rabbitstore.product.dto.CreateProductRequest;
import com.rabbitstore.product.dto.ProductFilterRequest;
import com.rabbitstore.product.dto.ProductListResponseDto;
import com.rabbitstore.product.dto.ProductMetadataDto;
import com.rabbitstore.product.dto.ProductPageResponseDto;
import com.rabbitstore.product.dto.ProductResponseDto;
import com.rabbitstore.product.dto.UpdateProductRequest;
import com.rabbitstore.product.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @PostMapping
    public ProductResponseDto createProduct(
            @Valid @RequestBody CreateProductRequest createProductRequest
            ){
        return productService.createProduct(createProductRequest);
    }

    @GetMapping
    public ProductPageResponseDto getAllProducts(ProductFilterRequest filter) {
        return productService.getAllProducts(filter);
    }

    @GetMapping("/metadata")
    public ProductMetadataDto getProductMetadata() {
        return productService.getProductMetadata();
    }

    @GetMapping("/{productId}")
    public ProductResponseDto getProductById(@PathVariable UUID productId) {
        return productService.getProductById(productId);
    }

    @GetMapping("/similar/{productId}")
    public List<ProductListResponseDto> getSimilarProducts(@PathVariable UUID productId) {
        return productService.getSimilarProducts(productId);
    }

    @GetMapping("/best-seller")
    public ProductResponseDto getBestSellerProduct() {
        return productService.getBestSellerProduct();
    }

    @PutMapping("/{productId}")
    public ProductResponseDto updateProduct(
            @PathVariable UUID productId,
            @Valid @RequestBody UpdateProductRequest request
    ) {
        return productService.updateProduct(productId, request);
    }

}
