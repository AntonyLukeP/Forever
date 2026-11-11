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
    SELECT pi
    FROM ProductImage pi
    WHERE pi.product.id IN :productIds
    ORDER BY pi.product.id ASC, pi.displayOrder ASC
""")
List<ProductImage> findForProductIds(
        @Param("productIds") List<UUID> productIds
);
}