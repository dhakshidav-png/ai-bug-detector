package com.bugdetector.backend.service;

import com.bugdetector.backend.model.User;
import com.bugdetector.backend.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;

import java.util.Optional;

/**
 * DEMO-ONLY auth service. Passwords are stored in plain text and there is no
 * session or token issued - the frontend just remembers "who's logged in"
 * itself. Users are now persisted in the H2 database, so accounts survive
 * a backend restart.
 * <p>
 * This is intentionally simple, per the "simple demo login" requirement -
 * not meant for real accounts or production use. To make this real later,
 * add password hashing (e.g. Spring Security + BCrypt) and a proper
 * session/JWT mechanism.
 */
@Service
public class AuthService {

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostConstruct
    private void seedDemoUser() {
        // Only seed once - if the DB file already has it (from a previous run), skip.
        if (!userRepository.existsByUsername("demo")) {
            userRepository.save(new User("demo", "demo123", "Jordan Diaz", "jordan@example.com"));
        }
    }

    public Optional<User> login(String username, String password) {
        return userRepository.findByUsername(username)
                .filter(u -> u.getPassword().equals(password));
    }

    public Optional<String> register(String username, String password, String name, String email) {
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return Optional.of("Username and password are required.");
        }
        if (userRepository.existsByUsername(username)) {
            return Optional.of("That username is already taken.");
        }
        String finalName = (name == null || name.isBlank()) ? username : name;
        String finalEmail = (email == null || email.isBlank()) ? username + "@example.com" : email;
        userRepository.save(new User(username, password, finalName, finalEmail));
        return Optional.empty(); // no error
    }
}
