package com.rabbitstore.address.service;

import com.rabbitstore.address.dto.SavedAddressRequest;
import com.rabbitstore.address.dto.SavedAddressResponse;

import java.util.List;
import java.util.UUID;

public interface SavedAddressService {

    List<SavedAddressResponse> getMyAddresses(UUID userId);

    SavedAddressResponse addAddress(UUID userId, SavedAddressRequest request);

    void deleteAddress(UUID userId, UUID addressId);
}
