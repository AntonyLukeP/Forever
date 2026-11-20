package com.rabbitstore.cart.service;

import com.rabbitstore.cart.dto.AddToCartRequest;
import com.rabbitstore.cart.dto.CartResponse;
import com.rabbitstore.cart.dto.UpdateCartQuantityRequest;

import java.util.UUID;

public interface CartService {
    CartResponse addToCart(AddToCartRequest request, UUID userId);
    CartResponse updateCartQuantity(UpdateCartQuantityRequest request, String guestId, UUID userId);
    CartResponse getCart(String guestId, UUID userId);
    CartResponse removeFromCart(UUID productId, String size, String color, String guestId, UUID userId);
    
}
