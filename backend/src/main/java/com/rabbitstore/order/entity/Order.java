package com.rabbitstore.order.entity;

import com.rabbitstore.common.entity.BaseEntity;
import com.rabbitstore.common.entity.ShippingAddress;
import com.rabbitstore.common.enums.OrderStatus;
import com.rabbitstore.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "orders")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Order extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @OneToMany(
            mappedBy = "order",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<OrderItem> orderItems = new ArrayList<>();

    @Embedded
    private ShippingAddress shippingAddress;

    private String paymentMethod;

    private Double totalPrice;

    private Boolean isPaid;

    private LocalDateTime paidAt;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    @Column(unique = true)
    private UUID checkoutId;

    @Column(columnDefinition = "TEXT")
    private String paymentReference;

}
