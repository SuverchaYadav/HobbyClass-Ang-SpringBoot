package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.service.UserService;
import com.hobbyclass.backend.service.MentorService;
import com.hobbyclass.backend.service.ClassEntityService;
import com.hobbyclass.backend.service.RegistrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
public class UserController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private MentorService mentorService;
    
    @Autowired
    private ClassEntityService classEntityService;
    
    @Autowired
    private RegistrationService registrationService;

    @PostMapping("/register-class")
    public ResponseEntity<Map<String, Object>> registerForClass(@RequestBody Map<String, Long> requestBody) {
        Long userId = requestBody.get("userId");
        Long classId = requestBody.get("classId");
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<User> userOpt = userService.getUserById(userId);
            Optional<ClassEntity> classOpt = classEntityService.getClassById(classId);
            
            if (!userOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            if (!classOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Class not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            // Check if user is already registered for this class
            List<Registration> existingRegistrations = registrationService.getUserRegistrations(userId);
            boolean alreadyRegistered = existingRegistrations.stream()
                    .anyMatch(reg -> reg.getClassEntity().getId().equals(classId));
                    
            if (alreadyRegistered) {
                response.put("success", false);
                response.put("message", "User is already registered for this class");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            }
            
            Registration registration = new Registration();
            registration.setUser(userOpt.get());
            registration.setClassEntity(classOpt.get());
            Registration savedRegistration = registrationService.createRegistration(registration);
            response.put("success", true);
            response.put("message", "Successfully registered for class");
            response.put("registrationId", savedRegistration.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/mentors")
    public ResponseEntity<Map<String, Object>> getAllMentors() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<Mentor> mentors = mentorService.getAllMentors();
            response.put("success", true);
            response.put("mentors", mentors);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch mentors: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/classes")
    public ResponseEntity<Map<String, Object>> getAllClasses() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<ClassEntity> classes = userService.getAllClasses();
            response.put("success", true);
            response.put("classes", classes);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch classes: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/{userId}/registrations")
    public ResponseEntity<Map<String, Object>> getUserRegistrations(@PathVariable Long userId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<User> userOpt = userService.getUserById(userId);
            if (!userOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            List<Registration> registrations = registrationService.getUserRegistrations(userId);
            response.put("success", true);
            response.put("registrations", registrations);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch registrations: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/classes/search")
    public ResponseEntity<Map<String, Object>> searchClasses(@RequestParam String keyword) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            List<ClassEntity> classes = classEntityService.searchByTitle(keyword);
            response.put("success", true);
            response.put("classes", classes);
            response.put("count", classes.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to search classes: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/mentors/{mentorId}/classes")
    public ResponseEntity<Map<String, Object>> getClassesByMentor(@PathVariable Long mentorId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Mentor> mentorOpt = mentorService.getMentorById(mentorId);
            if (!mentorOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            List<ClassEntity> classes = classEntityService.getClassesByMentorId(mentorId);
            response.put("success", true);
            response.put("classes", classes);
            response.put("mentor", mentorOpt.get());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch mentor classes: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
