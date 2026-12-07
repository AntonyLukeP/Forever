package com.rabbitstore.address.service.impl;

import com.rabbitstore.address.dto.SavedAddressRequest;
import com.rabbitstore.address.dto.SavedAddressResponse;
import com.rabbitstore.address.entity.SavedAddress;
import com.rabbitstore.address.repository.SavedAddressRepository;
import com.rabbitstore.address.service.SavedAddressService;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SavedAddressServiceImpl implements SavedAddressService {

    private final SavedAddressRepository savedAddressRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SavedAddressResponse> getMyAddresses(UUID userId) {
        return savedAddressRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    @Transactional
    public SavedAddressResponse addAddress(UUID userId, SavedAddressRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SavedAddress savedAddress = SavedAddress.builder()
                .user(user)
                .label(request.getLabel().trim())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .address(request.getAddress())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .country(request.getCountry())
                .phone(request.getPhone())
                .build();

        return mapToResponse(savedAddressRepository.save(savedAddress));
    }

    @Override
    @Transactional
    public void deleteAddress(UUID userId, UUID addressId) {
        SavedAddress savedAddress = savedAddressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));

        if (!savedAddress.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized access");
        }

        savedAddressRepository.delete(savedAddress);
    }

    private SavedAddressResponse mapToResponse(SavedAddress entity) {
        return SavedAddressResponse.builder()
                .id(entity.getId())
                .label(entity.getLabel())
                .firstName(entity.getFirstName())
                .lastName(entity.getLastName())
                .address(entity.getAddress())
                .city(entity.getCity())
                .postalCode(entity.getPostalCode())
                .country(entity.getCountry())
                .phone(entity.getPhone())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
