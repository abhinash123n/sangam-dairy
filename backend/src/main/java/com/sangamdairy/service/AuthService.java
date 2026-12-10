package com.sangamdairy.service;

import com.sangamdairy.dto.AuthResponse;
import com.sangamdairy.dto.LoginRequest;
import com.sangamdairy.dto.RegisterRequest;
import com.sangamdairy.entity.Role;
import com.sangamdairy.entity.User;
import com.sangamdairy.repository.UserRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse registerCustomer(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        String phone = request.phone().trim();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }
        if (userRepository.existsByPhone(phone)) {
            throw new IllegalArgumentException("An account with this phone number already exists");
        }

        User user = new User(
                request.name().trim(),
                email,
                phone,
                passwordEncoder.encode(request.password()),
                Role.CUSTOMER
        );

        User savedUser = userRepository.save(user);
        return toAuthResponse(savedUser, "Customer registered successfully");
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String identifier = request.identifier().trim();
        User user = userRepository.findFirstByEmailIgnoreCaseOrPhone(identifier, identifier)
                .orElseThrow(() -> new BadCredentialsException("Invalid email/mobile number or password"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadCredentialsException("Invalid email/mobile number or password");
        }

        return toAuthResponse(user, "Login successful");
    }

    @Transactional(readOnly = true)
    public AuthResponse currentCustomer(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Customer account not found"));
        return toAuthResponse(user, "Authenticated");
    }

    private AuthResponse toAuthResponse(User user, String message) {
        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                message
        );
    }
}
