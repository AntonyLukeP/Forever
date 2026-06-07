package com.rabbitstore.checkout.repository;

import com.rabbitstore.checkout.entity.Checkout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CheckoutRepository
        extends JpaRepository<Checkout, UUID> {
}