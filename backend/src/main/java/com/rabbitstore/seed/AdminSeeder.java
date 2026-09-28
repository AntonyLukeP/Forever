package com.rabbitstore.seed;

import com.rabbitstore.common.enums.Role;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
@Profile("dev")
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.seed-password}")
    private String adminPassword;

    @Override
    public void run(String... args) {

        if(userRepository.existsByEmail("admin@gmail.com")) {
            return;
        }

        User admin = User.builder()
                .name("Admin User")
                .email("admin@gmail.com")
                .password(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .build();

        userRepository.save(admin);

        System.out.println("==================================");
        System.out.println("ADMIN USER CREATED");
        System.out.println("==================================");
    }
}