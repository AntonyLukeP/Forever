package com.rabbitstore.cart.controller;

import com.rabbitstore.cart.dto.AddToCartRequest;
import com.rabbitstore.cart.dto.CartResponse;
import com.rabbitstore.cart.dto.UpdateCartQuantityRequest;
import com.rabbitstore.cart.service.CartService;
import com.rabbitstore.security.AuthenticatedUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    public CartResponse addToCart(
            @Valid @RequestBody AddToCartRequest request,
            Authentication authentication) {

        UUID userId = extractUserId(authentication);
        return cartService.addToCart(request, userId);
    }

    @GetMapping
    public CartResponse getCart(
            @RequestParam(required = false) String guestId,
            Authentication authentication) {

        UUID userId = extractUserId(authentication);
        return cartService.getCart(guestId, userId);
    }

    /**
     * PUT /api/cart/quantity
     * Increments or decrements the quantity of a cart item by one.
     * Body: { productId, size, color, guestId, action: "INCREMENT" | "DECREMENT" }
     */
    @PutMapping("/quantity")
    public CartResponse updateCartQuantity(
            @RequestBody UpdateCartQuantityRequest request,
            Authentication authentication) {

        UUID userId = extractUserId(authentication);
        return cartService.updateCartQuantity(request, request.getGuestId(), userId);
    }

    /**
     * DELETE /api/cart/{productId}?size=&color=&guestId=
     * Removes a specific item (matched by productId + size + color) from the cart.
     */
    @DeleteMapping("/{productId}")
    public CartResponse removeFromCart(
            @PathVariable UUID productId,
            @RequestParam String size,
            @RequestParam String color,
            @RequestParam(required = false) String guestId,
            Authentication authentication) {

        UUID userId = extractUserId(authentication);
        return cartService.removeFromCart(productId, size, color, guestId, userId);
    }

    private UUID extractUserId(Authentication authentication) {
        if (authentication != null &&
                authentication.getPrincipal() instanceof AuthenticatedUser user) {
            return user.getUserId();
        }
        return null;
    }
}
