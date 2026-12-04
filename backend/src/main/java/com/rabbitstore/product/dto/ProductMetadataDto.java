package com.rabbitstore.product.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductMetadataDto {

    private List<String> categories;
    private List<String> brands;
    private List<String> collections;
    private List<String> sizes;
    private List<String> colors;
    private List<String> materials;
}
