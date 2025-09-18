package com.hobbyclass.backend.repository;

import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.ClassEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface RegistrationRepository extends JpaRepository<Registration, Long> {
    
    // Find registrations by user
    List<Registration> findByUser(User user);
    
    // Find registrations by class
    List<Registration> findByClassEntity(ClassEntity classEntity);
    
    // Find registration by user and class (to check if already enrolled)
    Optional<Registration> findByUserAndClassEntity(User user, ClassEntity classEntity);
    
    // Check if user is already registered for a class
    boolean existsByUserAndClassEntity(User user, ClassEntity classEntity);
    
    // Count registrations for a specific class
    @Query("SELECT COUNT(r) FROM Registration r WHERE r.classEntity = :classEntity")
    Long countByClassEntity(ClassEntity classEntity);
    
    // Find all registrations for a specific user ID
    List<Registration> findByUserId(Long userId);
    
    // Find all registrations for a specific class ID
    List<Registration> findByClassEntityId(Long classId);
}
