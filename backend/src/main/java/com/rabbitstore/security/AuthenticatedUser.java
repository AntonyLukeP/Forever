package com.rabbitstore.security;

import lombok.Builder;
import lombok.Getter;

import java.security.Principal;
import java.util.UUID;

/**
 * Holds the identity of the currently authenticated user.
 * Implements Principal so Spring Security can use it as the authentication principal.
 */
@Getter
@Builder
public class AuthenticatedUser implements Principal {

    private UUID userId;

    private String email;

    private String role;

    /** Required by Principal — returns the user's email (same as the JWT subject). */
    @Override
    public String getName() {
        return email;
    }
}
