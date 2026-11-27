package com.rabbitstore.admin.controller;

import com.rabbitstore.admin.dto.CreateUserRequest;
import com.rabbitstore.admin.dto.UpdateRoleRequest;
import com.rabbitstore.admin.dto.UserResponse;
import com.rabbitstore.admin.service.AdminService;
import com.rabbitstore.order.dto.OrderResponse;
import com.rabbitstore.order.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final OrderService orderService;

    // ── User Management ───────────────────────────────────────────────────────

    /** GET /api/admin/users — list all users */
    @GetMapping("/users")
    public List<UserResponse> getAllUsers() {
        return adminService.getAllUsers();
    }

    /** POST /api/admin/users — create a user with any role */
    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(@Valid @RequestBody CreateUserRequest request) {
        return adminService.createUser(
                request.getName(),
                request.getEmail(),
                request.getPassword(),
                request.getRole()
        );
    }

    /** PUT /api/admin/users/{userId}/role — change role only */
    @PutMapping("/users/{userId}/role")
    public UserResponse updateUserRole(
            @PathVariable UUID userId,
            @Valid @RequestBody UpdateRoleRequest request
    ) {
        return adminService.updateUserRole(userId, request.getRole());
    }

    /** DELETE /api/admin/users/{userId} — permanently delete a user */
    @DeleteMapping("/users/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable UUID userId) {
        adminService.deleteUser(userId);
    }

    // ── Order Management ──────────────────────────────────────────────────────

    /** GET /api/admin/orders */
    @GetMapping("/orders")
    public List<OrderResponse> getAllOrders() {
        return orderService.getAllOrders();
    }

    /** GET /api/admin/orders/{orderId} */
    @GetMapping("/orders/{orderId}")
    public OrderResponse getOrderById(@PathVariable UUID orderId) {
        return orderService.getOrderByIdForAdmin(orderId);
    }

    /** PUT /api/admin/orders/{orderId}?status=Shipped */
    @PutMapping("/orders/{orderId}")
    public OrderResponse updateOrderStatus(
            @PathVariable UUID orderId,
            @RequestParam String status
    ) {
        return orderService.updateOrderStatus(orderId, status);
    }
}
