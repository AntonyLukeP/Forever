package com.rabbitstore.admin.service;

import com.rabbitstore.admin.dto.UserResponse;

import java.util.List;
import java.util.UUID;

public interface AdminService {

    List<UserResponse> getAllUsers();

    UserResponse createUser(String name, String email, String password, String role);

    UserResponse updateUserRole(UUID userId, String role);

    void deleteUser(UUID userId);
}
