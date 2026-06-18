package com.rabbitstore.seed;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
@Data
public class ProductSeedDto {

    private String name;
    private String description;

    private Double price;
    private Double discountPrice;

    private String category;
    private String gender;

    private String sku;
    private String brand;
    private String collection;

    private Integer stock;

    private Boolean isBestSeller;

    private List<String> colors;
    private List<String> sizes;
    private List<String> materials;

    private List<ProductImageSeedDto> images;
}