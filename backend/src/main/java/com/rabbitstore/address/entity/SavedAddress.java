package com.rabbitstore.address.entity;

import com.rabbitstore.common.entity.BaseEntity;
import com.rabbitstore.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_addresses")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedAddress extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String label;

    private String firstName;

    private String lastName;

    private String address;

    private String city;

    private String postalCode;

    private String country;

    private String phone;
}
