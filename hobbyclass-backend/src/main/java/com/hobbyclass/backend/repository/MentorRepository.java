package com.hobbyclass.backend.repository;

import com.hobbyclass.backend.entity.Mentor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface MentorRepository extends JpaRepository<Mentor, Long> {
    
    // Find mentor by email for authentication
    Optional<Mentor> findByEmail(String email);
    
    // Find mentor by email and password for login
    Optional<Mentor> findByEmailAndPassword(String email, String password);
    
    // Check if email already exists
    boolean existsByEmail(String email);
    
    // Find mentors by expertise
    List<Mentor> findByExpertiseContainingIgnoreCase(String expertise);
}
