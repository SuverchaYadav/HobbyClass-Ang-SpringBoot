package com.hobbyclass.backend.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    
    @Autowired
    private AdminService adminService;
    
    // // Dashboard Statistics
    // @GetMapping("/statistics")
    // public ResponseEntity<Map<String, Object>> getDashboardStatistics() {
    //     Map<String, Object> response = new HashMap<>();
    //     try {
    //         Map<String, Object> stats = new HashMap<>();
    //         stats.put("totalUsers", adminService.getTotalUsers());
    //         stats.put("totalMentors", adminService.getTotalMentors());
    //         stats.put("totalAdmins", adminService.getTotalAdmins());
            
    //         response.put("success", true);
    //         response.put("statistics", stats);
    //         return ResponseEntity.ok(response);
    //     } catch (Exception e) {
    //         response.put("success", false);
    //         response.put("message", "Error fetching statistics: " + e.getMessage());
    //         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    //     }
    // }
    
    // User Management Endpoints
    @GetMapping("/users")
    public ResponseEntity<Map<String, Object>> getAllUsers() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<User> users = adminService.getAllUsers();
            response.put("success", true);
            response.put("users", users);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching users: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> getUserById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<User> userOpt = adminService.getUserById(id);
            if (userOpt.isPresent()) {
                response.put("success", true);
                response.put("user", userOpt.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @PostMapping("/users")
    public ResponseEntity<Map<String, Object>> createUser(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            User newUser = new User();
            newUser.setName(request.get("name"));
            newUser.setEmail(request.get("email"));
            newUser.setPassword(request.get("password"));
            
            User savedUser = adminService.createUser(newUser);
            response.put("success", true);
            response.put("message", "User created successfully");
            response.put("user", savedUser);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error creating user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // @PutMapping("/users/{id}")
    // public ResponseEntity<Map<String, Object>> updateUser(@PathVariable Long id, @RequestBody Map<String, String> request) {
    //     Map<String, Object> response = new HashMap<>();
    //     try {
    //         Optional<User> userOpt = adminService.getUserById(id);
    //         if (userOpt.isPresent()) {
    //             User user = userOpt.get();
    //             user.setName(request.get("name"));
    //             user.setEmail(request.get("email"));
    //             if (request.get("password") != null && !request.get("password").isEmpty()) {
    //                 user.setPassword(request.get("password"));
    //             }
                
    //             User updatedUser = adminService.updateUser(user);
    //             response.put("success", true);
    //             response.put("message", "User updated successfully");
    //             response.put("user", updatedUser);
    //             return ResponseEntity.ok(response);
    //         } else {
    //             response.put("success", false);
    //             response.put("message", "User not found");
    //             return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    //         }
    //     } catch (Exception e) {
    //         response.put("success", false);
    //         response.put("message", "Error updating user: " + e.getMessage());
    //         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    //     }
    // }
    
    @DeleteMapping("/users/{id}")
    public ResponseEntity<Map<String, Object>> deleteUser(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<User> userOpt = adminService.getUserById(id);
            if (userOpt.isPresent()) {
                adminService.deleteUser(id);
                response.put("success", true);
                response.put("message", "User deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error deleting user: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/users/search")
    public ResponseEntity<Map<String, Object>> searchUsers(@RequestParam String email) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<User> users = adminService.searchUsersByEmail(email);
            response.put("success", true);
            response.put("users", users);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error searching users: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // Mentor Management Endpoints
    @GetMapping("/mentors")
    public ResponseEntity<Map<String, Object>> getAllMentors() {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Mentor> mentors = adminService.getAllMentors();
            response.put("success", true);
            response.put("mentors", mentors);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching mentors: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/mentors/{id}")
    public ResponseEntity<Map<String, Object>> getMentorById(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Mentor> mentorOpt = adminService.getMentorById(id);
            if (mentorOpt.isPresent()) {
                response.put("success", true);
                response.put("mentor", mentorOpt.get());
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching mentor: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @PostMapping("/mentors")
    public ResponseEntity<Map<String, Object>> createMentor(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Mentor newMentor = new Mentor();
            newMentor.setName(request.get("name"));
            newMentor.setEmail(request.get("email"));
            newMentor.setPassword(request.get("password"));
            newMentor.setExpertise(request.get("expertise"));
            newMentor.setProfileDescription(request.get("profileDescription"));
            
            Mentor savedMentor = adminService.createMentor(newMentor);
            response.put("success", true);
            response.put("message", "Mentor created successfully");
            response.put("mentor", savedMentor);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error creating mentor: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    // @PutMapping("/mentors/{id}")
    // public ResponseEntity<Map<String, Object>> updateMentor(@PathVariable Long id, @RequestBody Map<String, String> request) {
    //     Map<String, Object> response = new HashMap<>();
    //     try {
    //         Optional<Mentor> mentorOpt = adminService.getMentorById(id);
    //         if (mentorOpt.isPresent()) {
    //             Mentor mentor = mentorOpt.get();
    //             mentor.setName(request.get("name"));
    //             mentor.setEmail(request.get("email"));
    //             mentor.setExpertise(request.get("expertise"));
    //             mentor.setProfileDescription(request.get("profileDescription"));
    //             if (request.get("password") != null && !request.get("password").isEmpty()) {
    //                 mentor.setPassword(request.get("password"));
    //             }
                
    //             Mentor updatedMentor = adminService.updateMentor(mentor);
    //             response.put("success", true);
    //             response.put("message", "Mentor updated successfully");
    //             response.put("mentor", updatedMentor);
    //             return ResponseEntity.ok(response);
    //         } else {
    //             response.put("success", false);
    //             response.put("message", "Mentor not found");
    //             return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    //         }
    //     } catch (Exception e) {
    //         response.put("success", false);
    //         response.put("message", "Error updating mentor: " + e.getMessage());
    //         return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    //     }
    // }
    
    @DeleteMapping("/mentors/{id}")
    public ResponseEntity<Map<String, Object>> deleteMentor(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Mentor> mentorOpt = adminService.getMentorById(id);
            if (mentorOpt.isPresent()) {
                adminService.deleteMentor(id);
                response.put("success", true);
                response.put("message", "Mentor deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error deleting mentor: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/mentors/search")
    public ResponseEntity<Map<String, Object>> searchMentors(@RequestParam String email) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<Mentor> mentors = adminService.searchMentorsByEmail(email);
            response.put("success", true);
            response.put("mentors", mentors);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error searching mentors: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
