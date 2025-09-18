package com.hobbyclass.backend.service;

import com.hobbyclass.backend.entity.Admin;
import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.repository.AdminRepository;
import com.hobbyclass.backend.repository.UserRepository;
import com.hobbyclass.backend.repository.MentorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class AdminService {
    
    @Autowired
    private AdminRepository adminRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private MentorRepository mentorRepository;
    
    // Create new admin
    public Admin createAdmin(Admin admin) {
        if (adminRepository.existsByEmail(admin.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        return adminRepository.save(admin);
    }
    
    // Find admin by email
    public Optional<Admin> findByEmail(String email) {
        return adminRepository.findByEmail(email);
    }
    
    // Authenticate admin
    public Optional<Admin> authenticateAdmin(String email, String password) {
        return adminRepository.findByEmailAndPassword(email, password);
    }
    
    // Get admin by ID
    public Optional<Admin> getAdminById(Long id) {
        return adminRepository.findById(id);
    }
    
    // User management operations
    public List<User> getAllUsers() {
        return userRepository.findByRole("USER");
    }
    
    public User createUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        user.setRole("USER");
        return userRepository.save(user);
    }
    
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }
    
    public User updateUser(User user) {
        return userRepository.save(user);
    }
    
    public void deleteUser(Long id) {
        userRepository.deleteById(id);
    }
    
    // Mentor management operations
    public List<Mentor> getAllMentors() {
        return mentorRepository.findAll();
    }
    
    public Mentor createMentor(Mentor mentor) {
        if (mentorRepository.existsByEmail(mentor.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        return mentorRepository.save(mentor);
    }
    
    public Optional<Mentor> getMentorById(Long id) {
        return mentorRepository.findById(id);
    }
    
    public Mentor updateMentor(Mentor mentor) {
        return mentorRepository.save(mentor);
    }
    
    public void deleteMentor(Long id) {
        mentorRepository.deleteById(id);
    }
    
    // Statistics and overview methods
    public long getTotalUsers() {
        return userRepository.findByRole("USER").size();
    }
    
    public long getTotalMentors() {
        return mentorRepository.count();
    }
    
    public long getTotalAdmins() {
        return adminRepository.count();
    }
    
    // Search operations
    public List<User> searchUsersByEmail(String email) {
        return userRepository.findByRole("USER").stream()
                .filter(user -> user.getEmail().toLowerCase().contains(email.toLowerCase()))
                .toList();
    }
    
    public List<Mentor> searchMentorsByEmail(String email) {
        return mentorRepository.findAll().stream()
                .filter(mentor -> mentor.getEmail().toLowerCase().contains(email.toLowerCase()))
                .toList();
    }
}
