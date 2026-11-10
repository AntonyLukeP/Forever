package com.rabbitstore.admin.service.Impl;

import com.rabbitstore.admin.dto.UserResponse;
import com.rabbitstore.admin.service.AdminService;
import com.rabbitstore.common.enums.Role;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    /** Returns all registered users mapped to safe response DTOs (no password). */
    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * Creates a new user. The admin can assign any role at creation time.
     * Password is hashed with BCrypt — same as the normal registration flow.
     */
    @Override
    public UserResponse createUser(String name, String email, String password, String role) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already in use: " + email);
        }
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .role(parseRole(role))
                .build();
        return toResponse(userRepository.save(user));
    }

    /**
     * Changes the role of an existing user (CUSTOMER ↔ ADMIN).
     * Does NOT affect the user's password or other data.
     */
    @Override
    public UserResponse updateUserRole(UUID userId, String role) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found: " + userId));
        user.setRole(parseRole(role));
        return toResponse(userRepository.save(user));
    }

    /** Hard-deletes a user record. */
    @Override
    public void deleteUser(UUID userId) {
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found: " + userId);
        }
        userRepository.deleteById(userId);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private UserResponse toResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    private Role parseRole(String role) {
        try {
            return Role.valueOf(role.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role: " + role + ". Must be CUSTOMER or ADMIN.");
        }
    }
}
