package com.rabbitstore.checkout.entity;

import com.rabbitstore.common.entity.BaseEntity;
import com.rabbitstore.product.entity.Product;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "checkout_items")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CheckoutItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "checkout_id")
    private Checkout checkout;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;

    private Integer quantity;

    private Double price;

    private String size;

    private String color;

}
