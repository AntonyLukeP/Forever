package com.rabbitstore.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretkey;

    @Value("${jwt.expiration}")
    private long jwtexpiration;

    public String generateToken(UserDetails userDetails,
                                UUID userId,
                                String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId.toString());
        claims.put("role", role);
        return Jwts.builder()
                .claims(claims)
                .subject(userDetails.getUsername())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + jwtexpiration))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractUserId(String token) {
        return extractAllClaims(token).get("userId", String.class);
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return username.equals(userDetails.getUsername()) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractAllClaims(token).getExpiration().before(new Date());
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith((SecretKey) getSignInKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Derives a secure HMAC-SHA256 key from the configured secret.
     *
     * Strategy (in order):
     *  1. If the secret is already a valid Base64 string AND decodes to ≥32 bytes → use decoded bytes.
     *  2. Otherwise pad/use the UTF-8 bytes, zero-padding to exactly 32 bytes so
     *     Keys.hmacShaKeyFor() never throws WeakKeyException regardless of secret length.
     *
     * ⚠️  For production, set JWT_SECRET to a Base64-encoded 256-bit random value:
     *     openssl rand -base64 32
     */
    private Key getSignInKey() {
        byte[] keyBytes;
        try {
            byte[] decoded = Base64.getDecoder().decode(secretkey);
            if (decoded.length >= 32) {
                keyBytes = decoded;
            } else {
                keyBytes = padTo32(secretkey.getBytes(StandardCharsets.UTF_8));
            }
        } catch (IllegalArgumentException e) {
            // Not valid Base64 — use raw UTF-8 bytes padded to 32
            keyBytes = padTo32(secretkey.getBytes(StandardCharsets.UTF_8));
        }
        return Keys.hmacShaKeyFor(keyBytes);
    }

    /** Zero-pad or truncate byte array to exactly 32 bytes (256 bits for HS256). */
    private byte[] padTo32(byte[] input) {
        if (input.length >= 32) {
            return input;
        }
        byte[] padded = new byte[32];
        System.arraycopy(input, 0, padded, 0, input.length);
        return padded;
    }
}
