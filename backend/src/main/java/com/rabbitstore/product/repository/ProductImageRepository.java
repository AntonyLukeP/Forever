package com.rabbitstore.product.repository;

import com.rabbitstore.product.entity.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ProductImageRepository
        extends JpaRepository<ProductImage, UUID> {

    @Query("""
        SELECT image
        FROM ProductImage image
        WHERE image.product.id IN :productIds
        ORDER BY image.product.id ASC, image.id ASC
        """)
    List<ProductImage> findForProductIds(
            @Param("productIds") Collection<UUID> productIds
    );
}