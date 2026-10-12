package com.rabbitstore; // Use your actual base package

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertTrue;

class BcryptHashGeneratorTest {

    @Test
    void generateBcryptHash() {
        String rawPassword = System.getenv("ADMIN_RESET_PASSWORD");

        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalStateException(
                "Set the ADMIN_RESET_PASSWORD environment variable first."
            );
        }

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String hash = encoder.encode(rawPassword);

        // Verify that the generated hash matches the original password.
        assertTrue(encoder.matches(rawPassword, hash));

        System.out.println("Generated BCrypt hash: " + hash);
    }
}