package com.rabbitstore.order.controller;

import com.rabbitstore.order.dto.OrderResponse;
import com.rabbitstore.order.service.OrderService;
import com.rabbitstore.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @GetMapping("/my-orders")
      public List<OrderResponse> getMyOrders(Authentication authentication) {

        AuthenticatedUser user =  (AuthenticatedUser) authentication.getPrincipal();
        return orderService.getMyOrders(user.getUserId());
    }

    @GetMapping("/{orderId}")
    public OrderResponse getOrderById(
            @PathVariable UUID orderId,
            Authentication authentication
            ) {
        AuthenticatedUser user = (AuthenticatedUser) authentication.getPrincipal();
        return orderService.getOrderById(
                orderId,
                user.getUserId()
        );
    }

}
