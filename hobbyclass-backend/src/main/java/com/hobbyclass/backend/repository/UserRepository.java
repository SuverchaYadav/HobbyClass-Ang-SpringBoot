package com.hobbyclass.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.hobbyclass.backend.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Find user by email for authentication
    Optional<User> findByEmail(String email);
    
    // Find user by email and password for login
    Optional<User> findByEmailAndPassword(String email, String password);
    
    // Find users by role
    List<User> findByRole(String role);
    
    // Check if email already exists
    boolean existsByEmail(String email);
}
