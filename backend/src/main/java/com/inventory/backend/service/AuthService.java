package com.inventory.backend.service;

import com.inventory.backend.security.JwtUtil;
import com.inventory.backend.dto.LoginRequest;
import com.inventory.backend.model.Role;
import com.inventory.backend.model.User;
import com.inventory.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    public String login(LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            System.out.println("Login attempt for email: " + request.getEmail());
            System.out.println("Provided password: " + request.getPassword());
            System.out.println("Stored password hash: " + user.getPassword());
            
            if (passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                System.out.println("Password match successful");
                return jwtUtil.generateToken(user.getEmail(), user.getRole());
            } else {
                System.out.println("Password match failed");
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
            }
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    public User register(User user) {
        try {
            // Validate role
            Role role = Role.USER;  // Default to USER if role is not specified
            if (user.getRole() != null) {
                role = user.getRole();
            }
            user.setRole(role);

            // Set username if not provided (using email as default)
            if (user.getUsername() == null || user.getUsername().isEmpty()) {
                user.setUsername(user.getEmail().split("@")[0]); // Use email username as default
            }

            // Check if user already exists
            if (userRepository.findByEmail(user.getEmail()).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
            }

            // Hash password and save user
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            return userRepository.save(user);
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Registration failed: " + e.getMessage());
        }
    }

    public User getUserByToken(String token) {
        String email = jwtUtil.extractEmail(token);
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid token");
        }
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
