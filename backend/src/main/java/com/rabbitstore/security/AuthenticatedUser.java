package com.rabbitstore.security;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class AuthenticatedUser {

    private UUID userId;

    private String email;

    private String role;
}