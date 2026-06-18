package com.rabbitstore.seed;

import com.rabbitstore.common.enums.Role;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        if(userRepository.existsByEmail("admin@gmail.com")) {
            return;
        }

        User admin = User.builder()
                .name("Admin User")
                .email("admin@gmail.com")
                .password(passwordEncoder.encode("123456"))
                .role(Role.ROLE_ADMIN)
                .build();

        userRepository.save(admin);

        System.out.println("==================================");
        System.out.println("ADMIN USER CREATED");
        System.out.println("==================================");
    }
}