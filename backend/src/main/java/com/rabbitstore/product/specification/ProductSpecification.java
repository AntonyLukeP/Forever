package com.rabbitstore.product.specification;

import com.rabbitstore.product.dto.ProductFilterRequest;
import com.rabbitstore.product.entity.Product;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

public class ProductSpecification {

    public static Specification<Product> filterProducts(
            ProductFilterRequest filter
    ) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (hasText(filter.getCategory())) {
                predicates.add(
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(root.get("category")),
                                filter.getCategory().trim().toLowerCase(Locale.ROOT)
                        )
                );
            }

            if (hasText(filter.getGender())) {
                predicates.add(
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(root.get("gender")),
                                filter.getGender().trim().toLowerCase(Locale.ROOT)
                        )
                );
            }

            if (hasText(filter.getBrand())) {
                List<String> brands = splitLower(filter.getBrand());
                if (!brands.isEmpty()) {
                    predicates.add(criteriaBuilder.lower(root.get("brand")).in(brands));
                }
            }

            if (hasText(filter.getCollection()) && !filter.getCollection().trim().equalsIgnoreCase("all")) {
                predicates.add(
                        criteriaBuilder.equal(
                                criteriaBuilder.lower(root.get("collection")),
                                filter.getCollection().trim().toLowerCase(Locale.ROOT)
                        )
                );
            }

            if (hasText(filter.getSize())) {
                List<String> sizes = splitLower(filter.getSize());
                if (!sizes.isEmpty()) {
                    query.distinct(true);
                    Join<Product, String> sizeJoin = root.join("sizes");
                    predicates.add(criteriaBuilder.lower(sizeJoin).in(sizes));
                }
            }

            if (hasText(filter.getColor())) {
                List<String> colors = splitLower(filter.getColor());
                if (!colors.isEmpty()) {
                    query.distinct(true);
                    Join<Product, String> colorJoin = root.join("colors");
                    predicates.add(criteriaBuilder.lower(colorJoin).in(colors));
                }
            }

            if (hasText(filter.getMaterial())) {
                List<String> materials = splitLower(filter.getMaterial());
                if (!materials.isEmpty()) {
                    query.distinct(true);
                    Join<Product, String> materialJoin = root.join("materials");
                    predicates.add(criteriaBuilder.lower(materialJoin).in(materials));
                }
            }

            if (filter.getMinPrice() != null) {
                predicates.add(
                        criteriaBuilder.greaterThanOrEqualTo(
                                root.get("price"),
                                filter.getMinPrice()
                        )
                );
            }

            if (filter.getMaxPrice() != null) {
                predicates.add(
                        criteriaBuilder.lessThanOrEqualTo(
                                root.get("price"),
                                filter.getMaxPrice()
                        )
                );
            }

            if (hasText(filter.getSearch())) {
                predicates.add(
                        criteriaBuilder.like(
                                criteriaBuilder.lower(root.get("name")),
                                "%" + filter.getSearch().trim().toLowerCase(Locale.ROOT) + "%"
                        )
                );
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }

    private static boolean hasText(String value) {
        return value != null && !value.trim().isEmpty();
    }

    private static List<String> splitLower(String csv) {
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(s -> s.toLowerCase(Locale.ROOT))
                .toList();
    }
}
