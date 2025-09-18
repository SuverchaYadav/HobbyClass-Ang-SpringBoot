package com.hobbyclass.backend.service;

import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.repository.MentorRepository;
import com.hobbyclass.backend.repository.ClassEntityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class MentorService {
    
    @Autowired
    private MentorRepository mentorRepository;
    
    @Autowired
    private ClassEntityRepository classEntityRepository;
    
    // Create new mentor
    public Mentor createMentor(Mentor mentor) {
        if (mentorRepository.existsByEmail(mentor.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        return mentorRepository.save(mentor);
    }
    
    // Find mentor by email
    public Optional<Mentor> findByEmail(String email) {
        return mentorRepository.findByEmail(email);
    }
    
    // Authenticate mentor
    public Optional<Mentor> authenticateMentor(String email, String password) {
        return mentorRepository.findByEmailAndPassword(email, password);
    }
    
    // Get all mentors (for admin)
    public List<Mentor> getAllMentors() {
        return mentorRepository.findAll();
    }
    
    // Get mentor by ID
    public Optional<Mentor> getMentorById(Long id) {
        return mentorRepository.findById(id);
    }
    
    // Update mentor profile
    public Mentor updateMentorProfile(Long mentorId, String expertise, String profileDescription) {
        Optional<Mentor> mentorOpt = mentorRepository.findById(mentorId);
        if (mentorOpt.isEmpty()) {
            throw new RuntimeException("Mentor not found");
        }
        
        Mentor mentor = mentorOpt.get();
        mentor.setExpertise(expertise);
        mentor.setProfileDescription(profileDescription);
        return mentorRepository.save(mentor);
    }
    
    // Update mentor
    public Mentor updateMentor(Mentor mentor) {
        return mentorRepository.save(mentor);
    }
    
    // Delete mentor
    public void deleteMentor(Long id) {
        mentorRepository.deleteById(id);
    }
    
    // Get mentor's classes
    public List<ClassEntity> getMentorClasses(Long mentorId) {
        return classEntityRepository.findByMentorId(mentorId);
    }
    
    // Create a new class for mentor
    public ClassEntity createClass(Long mentorId, ClassEntity classEntity) {
        Optional<Mentor> mentorOpt = mentorRepository.findById(mentorId);
        if (mentorOpt.isEmpty()) {
            throw new RuntimeException("Mentor not found");
        }
        
        classEntity.setMentor(mentorOpt.get());
        return classEntityRepository.save(classEntity);
    }
    
    // Update a class (only if mentor owns it)
    public ClassEntity updateClass(Long mentorId, Long classId, ClassEntity updatedClass) {
        Optional<ClassEntity> classOpt = classEntityRepository.findById(classId);
        if (classOpt.isEmpty()) {
            throw new RuntimeException("Class not found");
        }
        
        ClassEntity existingClass = classOpt.get();
        
        // Check if mentor owns this class
        if (!existingClass.getMentor().getId().equals(mentorId)) {
            throw new RuntimeException("Mentor not authorized to update this class");
        }
        
        // Update class fields
        existingClass.setTitle(updatedClass.getTitle());
        existingClass.setCategory(updatedClass.getCategory());
        existingClass.setDate(updatedClass.getDate());
        existingClass.setTime(updatedClass.getTime());
        existingClass.setMaxStudents(updatedClass.getMaxStudents());
        existingClass.setDescription(updatedClass.getDescription());
        
        return classEntityRepository.save(existingClass);
    }
    
    // Delete a class (only if mentor owns it)
    public void deleteClass(Long mentorId, Long classId) {
        Optional<ClassEntity> classOpt = classEntityRepository.findById(classId);
        if (classOpt.isEmpty()) {
            throw new RuntimeException("Class not found");
        }
        
        ClassEntity classEntity = classOpt.get();
        
        // Check if mentor owns this class
        if (!classEntity.getMentor().getId().equals(mentorId)) {
            throw new RuntimeException("Mentor not authorized to delete this class");
        }
        
        classEntityRepository.deleteById(classId);
    }
    
    // Search mentors by expertise
    public List<Mentor> searchMentorsByExpertise(String expertise) {
        return mentorRepository.findByExpertiseContainingIgnoreCase(expertise);
    }
}
