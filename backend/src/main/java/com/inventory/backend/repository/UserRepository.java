package com.inventory.backend.repository;

import java.util.List;
import java.util.Optional;

import com.inventory.backend.model.Role;
import com.inventory.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);
    List<User> findByRole(Role role);
}

