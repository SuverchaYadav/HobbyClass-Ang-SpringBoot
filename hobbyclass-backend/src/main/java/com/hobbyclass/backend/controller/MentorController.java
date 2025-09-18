package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.service.MentorService;
import com.hobbyclass.backend.service.ClassEntityService;
import com.hobbyclass.backend.service.RegistrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@RestController
@RequestMapping("/api/mentor")
public class MentorController {
    
    @Autowired
    private MentorService mentorService;
    
    @Autowired
    private ClassEntityService classEntityService;
    
    @Autowired
    private RegistrationService registrationService;

    @PostMapping("/classes")
    public ResponseEntity<Map<String, Object>> createClass(@RequestBody Map<String, Object> classRequest) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Long mentorId = Long.valueOf(classRequest.get("mentorId").toString());
            String title = classRequest.get("title").toString();
            String description = classRequest.get("description").toString();
            String category = classRequest.get("category").toString();
            LocalDate date = LocalDate.parse(classRequest.get("date").toString());
            LocalTime time = LocalTime.parse(classRequest.get("time").toString());
            Integer maxStudents = Integer.valueOf(classRequest.get("maxStudents").toString());
            
            Optional<Mentor> mentorOpt = mentorService.getMentorById(mentorId);
            if (!mentorOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            ClassEntity newClass = new ClassEntity();
            newClass.setTitle(title);
            newClass.setDescription(description);
            newClass.setCategory(category);
            newClass.setDate(date);
            newClass.setTime(time);
            newClass.setMaxStudents(maxStudents);
            newClass.setMentor(mentorOpt.get());
            // Do NOT add newClass to mentorOpt.get().getClasses() before saving!
            // Only set mentor on class and save the class entity.
            ClassEntity savedClass = classEntityService.createClass(newClass);
            response.put("success", true);
            response.put("message", "Class created successfully");
            response.put("classId", savedClass.getId());
            response.put("class", savedClass);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to create class: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @PutMapping("/classes/{id}")
    public ResponseEntity<Map<String, Object>> updateClass(@PathVariable Long id, @RequestBody Map<String, Object> classRequest) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<ClassEntity> classOpt = classEntityService.getClassById(id);
            if (!classOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Class not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            ClassEntity existingClass = classOpt.get();
            
            // Update fields if provided
            if (classRequest.containsKey("title")) {
                existingClass.setTitle(classRequest.get("title").toString());
            }
            if (classRequest.containsKey("description")) {
                existingClass.setDescription(classRequest.get("description").toString());
            }
            if (classRequest.containsKey("category")) {
                existingClass.setCategory(classRequest.get("category").toString());
            }
            if (classRequest.containsKey("date")) {
                existingClass.setDate(LocalDate.parse(classRequest.get("date").toString()));
            }
            if (classRequest.containsKey("time")) {
                existingClass.setTime(LocalTime.parse(classRequest.get("time").toString()));
            }
            if (classRequest.containsKey("maxStudents")) {
                existingClass.setMaxStudents(Integer.valueOf(classRequest.get("maxStudents").toString()));
            }
            
            ClassEntity updatedClass = classEntityService.updateClass(existingClass);
            response.put("success", true);
            response.put("message", "Class updated successfully");
            response.put("class", updatedClass);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update class: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }

    @DeleteMapping("/classes/{id}")
    public ResponseEntity<Map<String, Object>> deleteClass(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<ClassEntity> classOpt = classEntityService.getClassById(id);
            if (!classOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Class not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            // Check if there are any registrations for this class
            List<Registration> registrations = registrationService.getClassRegistrations(id);
            if (!registrations.isEmpty()) {
                response.put("success", false);
                response.put("message", "Cannot delete class with existing registrations");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
            }
            
            classEntityService.deleteClass(id);
            response.put("success", true);
            response.put("message", "Class deleted successfully");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete class: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/profile/{mentorId}")
    public ResponseEntity<Map<String, Object>> getMentorProfile(@PathVariable Long mentorId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Mentor> mentorOpt = mentorService.getMentorById(mentorId);
            if (!mentorOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            Mentor mentor = mentorOpt.get();
            List<ClassEntity> mentorClasses = classEntityService.getClassesByMentorId(mentorId);
            
            response.put("success", true);
            response.put("mentor", mentor);
            response.put("classes", mentorClasses);
            response.put("totalClasses", mentorClasses.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch mentor profile: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/{mentorId}/classes")
    public ResponseEntity<Map<String, Object>> getMentorClasses(@PathVariable Long mentorId) {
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
            response.put("count", classes.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch mentor classes: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @GetMapping("/classes/{classId}/registrations")
    public ResponseEntity<Map<String, Object>> getClassRegistrations(@PathVariable Long classId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<ClassEntity> classOpt = classEntityService.getClassById(classId);
            if (!classOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Class not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            List<Registration> registrations = registrationService.getClassRegistrations(classId);
            response.put("success", true);
            response.put("registrations", registrations);
            response.put("count", registrations.size());
            response.put("availableSpots", classOpt.get().getMaxStudents() - registrations.size());
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to fetch class registrations: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    
    @PutMapping("/profile/{mentorId}")
    public ResponseEntity<Map<String, Object>> updateMentorProfile(@PathVariable Long mentorId, @RequestBody Map<String, String> profileRequest) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<Mentor> mentorOpt = mentorService.getMentorById(mentorId);
            if (!mentorOpt.isPresent()) {
                response.put("success", false);
                response.put("message", "Mentor not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
            
            Mentor mentor = mentorOpt.get();
            
            // Update fields if provided
            if (profileRequest.containsKey("name")) {
                mentor.setName(profileRequest.get("name"));
            }
            if (profileRequest.containsKey("email")) {
                mentor.setEmail(profileRequest.get("email"));
            }
            if (profileRequest.containsKey("expertise")) {
                mentor.setExpertise(profileRequest.get("expertise"));
            }
            if (profileRequest.containsKey("profileDescription")) {
                mentor.setProfileDescription(profileRequest.get("profileDescription"));
            }
            
            Mentor updatedMentor = mentorService.updateMentor(mentor);
            response.put("success", true);
            response.put("message", "Profile updated successfully");
            response.put("mentor", updatedMentor);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update profile: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
}
