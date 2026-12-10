package com.sangamdairy.dto;

public record AuthResponse(
        Long id,
        String name,
        String email,
        String phone,
        String role,
        String message
) {
}
