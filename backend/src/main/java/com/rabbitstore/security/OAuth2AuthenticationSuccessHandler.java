package com.rabbitstore.security;

import com.rabbitstore.common.enums.Role;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final CustomUserDetailsService customUserDetailsService;

    @Value("${app.oauth2.frontend-redirect-url:https://forever-opal.vercel.app/oauth2/callback}")
    private String frontendRedirectUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name  = oAuth2User.getAttribute("name");

        // Find existing user or create a new one (OAuth2 users get a random placeholder password)
        User user = userRepository.findByEmail(email).orElseGet(() ->
            userRepository.save(User.builder()
                .name(name != null ? name : email)
                .email(email)
                .password(UUID.randomUUID().toString()) // placeholder — never used for OAuth2 login
                .role(Role.CUSTOMER)
                .build())
        );

        // Generate JWT using the existing JwtService
        var userDetails = customUserDetailsService.loadUserByUsername(email);
        String token = jwtService.generateToken(userDetails, user.getId(), user.getRole().name());

        // Build redirect URL with token + user info as query params
        String redirectUrl = frontendRedirectUrl
                + "?token="  + URLEncoder.encode(token, StandardCharsets.UTF_8)
                + "&name="   + URLEncoder.encode(user.getName(), StandardCharsets.UTF_8)
                + "&email="  + URLEncoder.encode(user.getEmail(), StandardCharsets.UTF_8)
                + "&role="   + user.getRole().name()
                + "&id="     + user.getId().toString();

        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}
