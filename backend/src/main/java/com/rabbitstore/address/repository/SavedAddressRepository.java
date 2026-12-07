package com.rabbitstore.address.repository;

import com.rabbitstore.address.entity.SavedAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SavedAddressRepository extends JpaRepository<SavedAddress, UUID> {
    List<SavedAddress> findByUserIdOrderByCreatedAtDesc(UUID userId);
}
