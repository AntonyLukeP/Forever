package com.rabbitstore.product.dto;

import com.rabbitstore.product.dto.ProductImageRequest;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class UpdateProductRequest {

    @NotBlank
    private String name;

    private String description;

    @NotNull
    @DecimalMin(value = "0.0", inclusive = false)
    private Double price;

    @DecimalMin(value = "0.0", inclusive = false)
    private Double discountPrice;

    private String category;

    private String gender;

    @NotBlank
    private String sku;

    private String brand;

    private String collection;

    @NotNull
    @Min(0)
    private Integer stock;

    @NotNull
    private Boolean isBestSeller;

    private List<String> colors;

    private List<String> sizes;

    private List<String> materials;

    private List<ProductImageRequest> images;
}