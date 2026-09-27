package com.rabbitstore.checkout.entity;

import com.rabbitstore.common.entity.BaseEntity;
import com.rabbitstore.common.entity.ShippingAddress;
import com.rabbitstore.common.enums.PaymentStatus;
import com.rabbitstore.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "checkouts")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Checkout extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @OneToMany(
            mappedBy = "checkout",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<CheckoutItem> checkoutItems = new ArrayList<>();

    @Embedded
    private ShippingAddress shippingAddress;

    private String paymentMethod;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    @Column(columnDefinition = "TEXT")
    private String paymentDetails;

    private Double totalPrice;

}
