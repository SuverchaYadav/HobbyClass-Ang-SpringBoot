package com.hobbyclass.backend.repository;

import com.hobbyclass.backend.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    
    // Find admin by email for authentication
    Optional<Admin> findByEmail(String email);
    
    // Find admin by email and password for login
    Optional<Admin> findByEmailAndPassword(String email, String password);
    
    // Check if email already exists
    boolean existsByEmail(String email);
}
