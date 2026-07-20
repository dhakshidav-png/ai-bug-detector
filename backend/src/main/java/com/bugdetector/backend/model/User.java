package com.bugdetector.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * DEMO-ONLY user entity. Password is stored in plain text and there is no
 * session/token mechanism - this is intentionally a simple, insecure demo
 * login, not suitable for real user data or production use.
 * <p>
 * Persisted to the H2 file database, so accounts now survive a backend
 * restart (unlike the earlier in-memory version).
 */
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password;

    private String name;
    private String email;

    public User() {
    }

    public User(String username, String password, String name, String email) {
        this.username = username;
        this.password = password;
        this.name = name;
        this.email = email;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    /** Safe view returned to the frontend - never includes the password. */
    public PublicUser toPublic() {
        return new PublicUser(username, name, email);
    }

    public static class PublicUser {
        private final String username;
        private final String name;
        private final String email;

        public PublicUser(String username, String name, String email) {
            this.username = username;
            this.name = name;
            this.email = email;
        }

        public String getUsername() {
            return username;
        }

        public String getName() {
            return name;
        }

        public String getEmail() {
            return email;
        }
    }
}
