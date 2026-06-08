package com.rabbitstore.admin.controller;

import com.rabbitstore.order.dto.OrderResponse;
import com.rabbitstore.order.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final OrderService orderService;

    @GetMapping("/orders")
    public List<OrderResponse> getAllOrders() {

        return orderService.getAllOrders();
    }

    @PutMapping("/orders/{orderId}")
    public OrderResponse updateOrderStatus(
            @PathVariable UUID orderId,

            @RequestParam String status
    ) {

        return orderService.updateOrderStatus(
                orderId,
                status
        );
    }
}