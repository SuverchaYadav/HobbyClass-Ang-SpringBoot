package com.hobbyclass.backend.service;

import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.repository.UserRepository;
import com.hobbyclass.backend.repository.ClassEntityRepository;
import com.hobbyclass.backend.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ClassEntityRepository classEntityRepository;
    
    @Autowired
    private RegistrationRepository registrationRepository;
    
    // Create new user
    public User createUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        user.setRole("USER"); // Set default role
        return userRepository.save(user);
    }
    
    // Find user by email
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    // Authenticate user
    public Optional<User> authenticateUser(String email, String password) {
        return userRepository.findByEmailAndPassword(email, password);
    }
    
    // Get all users (for admin)
    public List<User> getAllUsers() {
        return userRepository.findByRole("USER");
    }
    
    // Get user by ID
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }
    
    // Update user
    public User updateUser(User user) {
        return userRepository.save(user);
    }
    
    // Delete user
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
    
    // Get all available classes for exploration
    public List<ClassEntity> getAllClasses() {
        return classEntityRepository.findAll();
    }
    
    // Get classes with available spots
    public List<ClassEntity> getClassesWithAvailableSpots() {
        return classEntityRepository.findClassesWithAvailableSpots();
    }
    
    // Enroll user in a class
    public Registration enrollInClass(Long userId, Long classId) {
        Optional<User> userOpt = userRepository.findById(userId);
        Optional<ClassEntity> classOpt = classEntityRepository.findById(classId);
        
        if (userOpt.isEmpty() || classOpt.isEmpty()) {
            throw new RuntimeException("User or Class not found");
        }
        
        User user = userOpt.get();
        ClassEntity classEntity = classOpt.get();
        
        // Check if already enrolled
        if (registrationRepository.existsByUserAndClassEntity(user, classEntity)) {
            throw new RuntimeException("User already enrolled in this class");
        }
        
        // Check if class is full
        Long currentEnrollments = registrationRepository.countByClassEntity(classEntity);
        if (currentEnrollments >= classEntity.getMaxStudents()) {
            throw new RuntimeException("Class is full");
        }
        
        Registration registration = new Registration();
        registration.setUser(user);
        registration.setClassEntity(classEntity);
        
        return registrationRepository.save(registration);
    }
    
    // Get user's enrolled classes
    public List<Registration> getUserEnrollments(Long userId) {
        return registrationRepository.findByUserId(userId);
    }
    
    // Unenroll from a class
    public void unenrollFromClass(Long userId, Long classId) {
        Optional<User> userOpt = userRepository.findById(userId);
        Optional<ClassEntity> classOpt = classEntityRepository.findById(classId);
        
        if (userOpt.isPresent() && classOpt.isPresent()) {
            Optional<Registration> registration = registrationRepository.findByUserAndClassEntity(userOpt.get(), classOpt.get());
            if (registration.isPresent()) {
                registrationRepository.delete(registration.get());
            } else {
                throw new RuntimeException("User not enrolled in this class");
            }
        } else {
            throw new RuntimeException("User or Class not found");
        }
    }
}
