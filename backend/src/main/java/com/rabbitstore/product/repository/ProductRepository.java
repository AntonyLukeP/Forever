package com.rabbitstore.product.repository;

import com.rabbitstore.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductRepository extends JpaRepository<Product, UUID>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySku(String sku);

    List<Product> findTop4ByCategoryAndGenderAndIdNot(String category, String gender, UUID id);

    Optional<Product> findFirstByIsBestSellerTrue();

        @Modifying
    @Query("""
        UPDATE Product p
        SET p.isBestSeller = false
        WHERE p.isBestSeller = true
        AND p.id <> :productId
    """)
    int removeOtherBestSellers(
            @Param("productId") UUID productId
    );

    @Query("SELECT DISTINCT p.category FROM Product p WHERE p.category IS NOT NULL AND TRIM(p.category) <> '' ORDER BY p.category")
    List<String> findDistinctCategories();

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.brand IS NOT NULL AND TRIM(p.brand) <> '' ORDER BY p.brand")
    List<String> findDistinctBrands();

    @Query("SELECT DISTINCT p.collection FROM Product p WHERE p.collection IS NOT NULL AND TRIM(p.collection) <> '' ORDER BY p.collection")
    List<String> findDistinctCollections();

    @Query("SELECT DISTINCT s FROM Product p JOIN p.sizes s WHERE s IS NOT NULL AND TRIM(s) <> '' ORDER BY s")
    List<String> findDistinctSizes();

    @Query("SELECT DISTINCT c FROM Product p JOIN p.colors c WHERE c IS NOT NULL AND TRIM(c) <> '' ORDER BY c")
    List<String> findDistinctColors();

    @Query("SELECT DISTINCT m FROM Product p JOIN p.materials m WHERE m IS NOT NULL AND TRIM(m) <> '' ORDER BY m")
    List<String> findDistinctMaterials();
}
