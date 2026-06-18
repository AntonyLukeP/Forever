package com.rabbitstore.seed;

import lombok.Data;

import java.util.List;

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

    private List<String> images;
}