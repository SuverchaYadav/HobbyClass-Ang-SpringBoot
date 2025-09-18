package com.hobbyclass.backend.service;

import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.repository.ClassEntityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class ClassEntityService {
    
    @Autowired
    private ClassEntityRepository classEntityRepository;
    
    // Get all classes
    public List<ClassEntity> getAllClasses() {
        return classEntityRepository.findAll();
    }
    
    // Get class by ID
    public Optional<ClassEntity> getClassById(Long id) {
        return classEntityRepository.findById(id);
    }
    
    // Get classes with available spots
    public List<ClassEntity> getClassesWithAvailableSpots() {
        return classEntityRepository.findClassesWithAvailableSpots();
    }
    
    // Get upcoming classes
    public List<ClassEntity> getUpcomingClasses() {
        return classEntityRepository.findByDateGreaterThanEqualOrderByDateAsc(LocalDate.now());
    }
    
    // Search classes by category
    public List<ClassEntity> searchByCategory(String category) {
        return classEntityRepository.findByCategoryContainingIgnoreCase(category);
    }
    
    // Search classes by title
    public List<ClassEntity> searchByTitle(String title) {
        return classEntityRepository.findByTitleContainingIgnoreCase(title);
    }
    
    // Get classes by mentor ID
    public List<ClassEntity> getClassesByMentorId(Long mentorId) {
        return classEntityRepository.findByMentorId(mentorId);
    }
    
    // Create class
    public ClassEntity createClass(ClassEntity classEntity) {
        return classEntityRepository.save(classEntity);
    }
    
    // Update class
    public ClassEntity updateClass(ClassEntity classEntity) {
        return classEntityRepository.save(classEntity);
    }
    
    // Delete class
    public void deleteClass(Long id) {
        classEntityRepository.deleteById(id);
    }
}
