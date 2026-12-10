package com.sangamdairy.repository;

import com.sangamdairy.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByPhone(String phone);
    Optional<User> findFirstByEmailIgnoreCaseOrPhone(String email, String phone);
    Optional<User> findByEmailIgnoreCase(String email);
}
