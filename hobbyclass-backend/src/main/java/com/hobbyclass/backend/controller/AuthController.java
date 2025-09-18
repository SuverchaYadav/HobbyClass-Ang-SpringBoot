package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.Admin;
import com.hobbyclass.backend.service.UserService;
import com.hobbyclass.backend.service.MentorService;
import com.hobbyclass.backend.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private MentorService mentorService;
    
    @Autowired
    private AdminService adminService;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> loginRequest) {
        String email = loginRequest.get("email");
        String password = loginRequest.get("password");
        String role = loginRequest.get("role"); // Optional - if not provided, try all roles
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            // If role is specified, try that role first
            if ("USER".equals(role)) {
                Optional<User> userOpt = userService.authenticateUser(email, password);
                if (userOpt.isPresent()) {
                    User user = userOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("userId", user.getId());
                    response.put("username", user.getName());
                    response.put("role", "USER");
                    return ResponseEntity.ok(response);
                }
            } else if ("MENTOR".equals(role)) {
                Optional<Mentor> mentorOpt = mentorService.authenticateMentor(email, password);
                if (mentorOpt.isPresent()) {
                    Mentor mentor = mentorOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("mentorId", mentor.getId());
                    response.put("name", mentor.getName());
                    response.put("role", "MENTOR");
                    return ResponseEntity.ok(response);
                }
            } else if ("ADMIN".equals(role)) {
                Optional<Admin> adminOpt = adminService.authenticateAdmin(email, password);
                if (adminOpt.isPresent()) {
                    Admin admin = adminOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("adminId", admin.getId());
                    response.put("name", admin.getName());
                    response.put("role", "ADMIN");
                    return ResponseEntity.ok(response);
                }
            } else {
                // No role specified or invalid role - try all roles
                
                // Try USER first
                Optional<User> userOpt = userService.authenticateUser(email, password);
                if (userOpt.isPresent()) {
                    User user = userOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("userId", user.getId());
                    response.put("username", user.getName());
                    response.put("role", "USER");
                    return ResponseEntity.ok(response);
                }
                
                // Try MENTOR
                Optional<Mentor> mentorOpt = mentorService.authenticateMentor(email, password);
                if (mentorOpt.isPresent()) {
                    Mentor mentor = mentorOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("mentorId", mentor.getId());
                    response.put("name", mentor.getName());
                    response.put("role", "MENTOR");
                    return ResponseEntity.ok(response);
                }
                
                // Try ADMIN
                Optional<Admin> adminOpt = adminService.authenticateAdmin(email, password);
                if (adminOpt.isPresent()) {
                    Admin admin = adminOpt.get();
                    response.put("success", true);
                    response.put("message", "Login successful");
                    response.put("adminId", admin.getId());
                    response.put("name", admin.getName());
                    response.put("role", "ADMIN");
                    return ResponseEntity.ok(response);
                }
            }
            
            response.put("success", false);
            response.put("message", "Invalid credentials");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Login failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, String> registerRequest) {
        String username = registerRequest.get("username");
        String email = registerRequest.get("email");
        String password = registerRequest.get("password");
        String role = registerRequest.get("role"); // USER, MENTOR, ADMIN
        
        Map<String, Object> response = new HashMap<>();
        
        try {
            if ("USER".equals(role)) {
                User newUser = new User();
                newUser.setName(username);
                newUser.setEmail(email);
                newUser.setPassword(password);
                newUser.setRole("USER");
                
                User savedUser = userService.createUser(newUser);
                response.put("success", true);
                response.put("message", "User registered successfully");
                response.put("userId", savedUser.getId());
                response.put("username", savedUser.getName());
                return ResponseEntity.status(HttpStatus.CREATED).body(response);
                
            } else if ("MENTOR".equals(role)) {
                String expertise = registerRequest.get("expertise");
                String profileDescription = registerRequest.get("profileDescription");
                
                Mentor newMentor = new Mentor();
                newMentor.setName(username);
                newMentor.setEmail(email);
                newMentor.setPassword(password); // Fix: set password for mentor
                newMentor.setExpertise(expertise);
                newMentor.setProfileDescription(profileDescription);
                
                Mentor savedMentor = mentorService.createMentor(newMentor);
                response.put("success", true);
                response.put("message", "Mentor registered successfully");
                response.put("mentorId", savedMentor.getId());
                response.put("name", savedMentor.getName());
                return ResponseEntity.status(HttpStatus.CREATED).body(response);
                
            } else if ("ADMIN".equals(role)) {
                Admin newAdmin = new Admin();
                newAdmin.setName(username);
                newAdmin.setEmail(email);
                newAdmin.setPassword(password); // Fix: set password for admin
                
                Admin savedAdmin = adminService.createAdmin(newAdmin);
                response.put("success", true);
                response.put("message", "Admin registered successfully");
                response.put("adminId", savedAdmin.getId());
                response.put("name", savedAdmin.getName());
                return ResponseEntity.status(HttpStatus.CREATED).body(response);
            }
            
            response.put("success", false);
            response.put("message", "Invalid role specified");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
}
