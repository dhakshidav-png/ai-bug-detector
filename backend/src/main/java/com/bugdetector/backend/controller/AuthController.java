package com.bugdetector.backend.controller;

import com.bugdetector.backend.model.AuthRequest;
import com.bugdetector.backend.model.User;
import com.bugdetector.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody AuthRequest request) {
        Optional<User> user = authService.login(request.getUsername(), request.getPassword());
        if (user.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid username or password"));
        }
        return ResponseEntity.ok(user.get().toPublic());
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody AuthRequest request) {
        Optional<String> error = authService.register(
                request.getUsername(), request.getPassword(), request.getName(), request.getEmail());

        if (error.isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", error.get()));
        }

        // Log the new user straight in and return their public profile.
        User user = authService.login(request.getUsername(), request.getPassword()).orElseThrow();
        return ResponseEntity.ok(user.toPublic());
    }
}
