package com.rabbitstore.address.controller;

import com.rabbitstore.address.dto.SavedAddressRequest;
import com.rabbitstore.address.dto.SavedAddressResponse;
import com.rabbitstore.address.service.SavedAddressService;
import com.rabbitstore.security.AuthenticatedUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/addresses")
@RequiredArgsConstructor
public class SavedAddressController {

    private final SavedAddressService savedAddressService;

    @GetMapping
    public List<SavedAddressResponse> getMyAddresses(Authentication authentication) {
        AuthenticatedUser user = (AuthenticatedUser) authentication.getPrincipal();
        return savedAddressService.getMyAddresses(user.getUserId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedAddressResponse addAddress(
            @Valid @RequestBody SavedAddressRequest request,
            Authentication authentication
    ) {
        AuthenticatedUser user = (AuthenticatedUser) authentication.getPrincipal();
        return savedAddressService.addAddress(user.getUserId(), request);
    }

    @DeleteMapping("/{addressId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(
            @PathVariable UUID addressId,
            Authentication authentication
    ) {
        AuthenticatedUser user = (AuthenticatedUser) authentication.getPrincipal();
        savedAddressService.deleteAddress(user.getUserId(), addressId);
    }
}
