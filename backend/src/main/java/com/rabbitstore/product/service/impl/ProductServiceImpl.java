package com.rabbitstore.product.service.impl;

import com.rabbitstore.product.dto.CreateProductRequest;
import com.rabbitstore.product.dto.ProductFilterRequest;
import com.rabbitstore.product.dto.ProductImageRequest;
import com.rabbitstore.product.dto.ProductListResponseDto;
import com.rabbitstore.product.dto.ProductPageResponseDto;
import com.rabbitstore.product.dto.ProductResponseDto;
import com.rabbitstore.product.dto.UpdateProductRequest;
import com.rabbitstore.product.entity.Product;
import com.rabbitstore.product.entity.ProductImage;
import com.rabbitstore.product.repository.ProductImageRepository;
import com.rabbitstore.product.repository.ProductRepository;
import com.rabbitstore.product.service.ProductService;
import com.rabbitstore.product.specification.ProductSpecification;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import org.springframework.data.domain.Pageable;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;

    @Override
    @Transactional
    public ProductResponseDto createProduct(CreateProductRequest request) {

        Product product = Product.builder()
                .name(request.getName())
                .description(request.getDescription())
                .price(request.getPrice())
                .discountPrice(request.getDiscountPrice())
                .category(request.getCategory())
                .gender(request.getGender())
                .sku(request.getSku())
                .brand(request.getBrand())
                .collection(request.getCollection())
                .stock(request.getStock())
                .isBestSeller(request.getIsBestSeller())
                .colors(request.getColors())
                .sizes(request.getSizes())
                .materials(request.getMaterials())
                .build();

        if(request.getImages() != null) {
            request.getImages().forEach(imageRequest -> {
                ProductImage productImage = ProductImage.builder()
                        .url(imageRequest.getUrl())
                        .altText(imageRequest.getAltText())
                        .product(product)
                        .build();

                product.getImages().add(productImage);
            });
        }

        Product savedProduct = productRepository.save(product);

        return mapToResponse(savedProduct);
    }

    @Override
    @Transactional(readOnly = true)
    public ProductPageResponseDto getAllProducts(ProductFilterRequest filter) {

        Pageable pageable = PageRequest.of(
                filter.getPage(),
                filter.getLimit()
        );

        Page<Product> productPage = productRepository.findAll(
                ProductSpecification.filterProducts(filter),
                pageable
        );

        return ProductPageResponseDto.builder()
            .products(mapToListResponses(productPage.getContent()))
            .currentPage(productPage.getNumber())
            .pageSize(productPage.getSize())
            .totalElements(productPage.getTotalElements())
            .totalPages(productPage.getTotalPages())
            .hasNext(productPage.hasNext())
            .hasPrevious(productPage.hasPrevious())
            .build();
}

    @Override
    public ProductResponseDto getProductById(UUID productId) {
        Product product = productRepository.findById(productId).orElseThrow(()->
                new RuntimeException("Product Not Found"));
        return mapToResponse(product);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProductListResponseDto> getSimilarProducts(UUID productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product Not Found"));
        List<Product> similarProducts =
            productRepository.findTop4ByCategoryAndGenderAndIdNot(
                    product.getCategory(),
                    product.getGender(),
                    product.getId()
            );

    return mapToListResponses(similarProducts);
    }

    @Override
    public ProductResponseDto getBestSellerProduct() {
        Product product = productRepository
                .findFirstByIsBestSellerTrue()
                .orElseGet(() -> productRepository.findAll(PageRequest.of(0, 1))
                        .stream().findFirst()
                        .orElseThrow(() -> new RuntimeException("No products found")));
        return mapToResponse(product);
    }

    @Override
@Transactional
public ProductResponseDto updateProduct(
        UUID productId,
        UpdateProductRequest request
) {
    // 1. Find the existing product.
    Product product = productRepository.findById(productId)
            .orElseThrow(() ->
                    new RuntimeException("Product Not Found"));

    // 2. Check whether another product already uses this SKU.
    productRepository.findBySku(request.getSku())
            .filter(existingProduct ->
                    !existingProduct.getId().equals(productId))
            .ifPresent(existingProduct -> {
                throw new IllegalArgumentException(
                        "SKU already belongs to another product");
            });

    // 3. Update the existing entity.
    product.setName(request.getName());
    product.setDescription(request.getDescription());
    product.setPrice(request.getPrice());
    product.setDiscountPrice(request.getDiscountPrice());
    product.setCategory(request.getCategory());
    product.setGender(request.getGender());
    product.setSku(request.getSku());
    product.setBrand(request.getBrand());
    product.setCollection(request.getCollection());
    product.setStock(request.getStock());
    product.setIsBestSeller(request.getIsBestSeller());
    product.setColors(request.getColors());
    product.setSizes(request.getSizes());
    product.setMaterials(request.getMaterials());

    
        if (request.getImages() != null) {
            List<ProductImage> existingImages =
                new ArrayList<>(product.getImages());

        // Remove existing images that are not in the submitted list.
        for (ProductImage existingImage : existingImages) {
            boolean shouldKeep = request.getImages().stream()
                        .anyMatch(requestImage ->
                                existingImage.getUrl().equals(requestImage.getUrl()));

                if (!shouldKeep) {
                product.removeImage(existingImage);
                }
        }

        // Add images whose URLs are not already associated with the product.
        for (ProductImageRequest imageRequest : request.getImages()) {
                boolean alreadyExists = product.getImages().stream()
                        .anyMatch(existingImage ->
                                existingImage.getUrl().equals(imageRequest.getUrl()));

                if (!alreadyExists) {
                ProductImage image = ProductImage.builder()
                        .url(imageRequest.getUrl())
                        .altText(imageRequest.getAltText())
                        .build();

                product.addImage(image);
                }
        }
        }


    // 4. Return the updated representation.
    // JPA dirty checking persists the managed entity at commit.
    return mapToResponse(product);
}

    private ProductResponseDto mapToResponse(Product product) {

        return ProductResponseDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .category(product.getCategory())
                .gender(product.getGender())
                .sku(product.getSku())
                .brand(product.getBrand())
                .collection(product.getCollection())
                .stock(product.getStock())
                .isBestSeller(product.getIsBestSeller())
                .colors(product.getColors())
                .sizes(product.getSizes())
                .materials(product.getMaterials())

                .images(
                        product.getImages()
                                .stream()
                                .map(image ->
                                        ProductImageRequest.builder()
                                                .url(image.getUrl())
                                                .altText(image.getAltText())
                                                .build()
                                )
                                .collect(Collectors.toList())
                )

                .build();
    }

    private List<ProductListResponseDto> mapToListResponses(
        List<Product> products
        ) {
        if (products.isEmpty()) {
                return List.of();
        }

        // 1. Collect the IDs of products on this page.
        List<UUID> productIds = products.stream()
                .map(Product::getId)
                .toList();

        // 2. Fetch all matching image records in one query.
        List<ProductImage> images =
                productImageRepository.findForProductIds(productIds);

        // 3. Keep the first ordered image for each product.
        Map<UUID, ProductImage> firstImageByProductId =
                new HashMap<>();

        for (ProductImage image : images) {
                UUID productId = image.getProduct().getId();

                firstImageByProductId.putIfAbsent(productId, image);
        }

        // 4. Construct lightweight DTOs in the original product order.
        return products.stream()
                .map(product -> {
                        ProductImage image =
                                firstImageByProductId.get(product.getId());

                        return ProductListResponseDto.builder()
                                .id(product.getId())
                                .name(product.getName())
                                .price(product.getPrice())
                                .stock(product.getStock())
                                .sku(product.getSku())
                                .imageUrl(
                                        image != null ? image.getUrl() : null
                                )
                                .imageAlt(
                                        image != null && image.getAltText() != null
                                                ? image.getAltText()
                                                : product.getName()
                                )
                                .build();
                })
                .toList();
        }

}
