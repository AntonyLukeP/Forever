package com.rabbitstore.checkout.controller;

import com.rabbitstore.checkout.dto.CheckoutResponse;
import com.rabbitstore.checkout.dto.CreateCheckoutRequest;
import com.rabbitstore.checkout.service.CheckoutService;
import com.rabbitstore.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/checkout")
@RequiredArgsConstructor
public class CheckoutController {

    private final CheckoutService checkoutService;

    @PostMapping
    public CheckoutResponse createCheckout(
            @RequestBody CreateCheckoutRequest request,
            Authentication authentication
            ){
        AuthenticatedUser user = (AuthenticatedUser)
                authentication.getPrincipal();
        return checkoutService.createCheckout(
                request,
                user.getUserId()
        );
    }

    @PutMapping("/{checkoutId}/pay")
    public CheckoutResponse updatePayment(
            @PathVariable UUID checkoutId,
            @RequestBody String paymentDetails
            ){
        return checkoutService.updatePayment(
                checkoutId,paymentDetails
        );
    }

    @PostMapping("/{checkoutId}/finalize")
    public void finalizeCheckout(
            @PathVariable UUID checkoutId
    ){
        checkoutService.finalizeCheckout(checkoutId);
    }


}
