package com.rabbitstore.seed;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rabbitstore.product.entity.Product;
import com.rabbitstore.product.entity.ProductImage;
import com.rabbitstore.product.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ProductSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;

    @Override
    public void run(String... args) throws Exception {

        if(productRepository.count() > 0){
            return;
        }

        InputStream inputStream =
                new ClassPathResource(
                        "data/products.json"
                ).getInputStream();

        List<ProductSeedDto> seedProducts =
                objectMapper.readValue(
                        inputStream,
                        new TypeReference<>() {}
                );

        for(ProductSeedDto dto : seedProducts){

            Product product = Product.builder()
                    .name(dto.getName())
                    .description(dto.getDescription())
                    .price(dto.getPrice())
                    .discountPrice(dto.getDiscountPrice())
                    .category(dto.getCategory())
                    .gender(dto.getGender())
                    .sku(dto.getSku())
                    .brand(dto.getBrand())
                    .collection(dto.getCollection())
                    .stock(dto.getStock())
                    .isBestSeller(dto.getIsBestSeller())
                    .colors(dto.getColors())
                    .sizes(dto.getSizes())
                    .materials(dto.getMaterials())
                    .build();

            if(dto.getImages() != null){

                dto.getImages().forEach(imageDto -> {

                    ProductImage image =
                            ProductImage.builder()
                                    .url(imageDto.getUrl())
                                    .altText(product.getName())
                                    .product(product)
                                    .build();

                    product.getImages().add(image);
                });
            }

            productRepository.save(product);
        }

        System.out.println(
                "PRODUCT SEEDING COMPLETED"
        );
    }
}