package com.hobbyclass.backend.repository;

import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.entity.Mentor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ClassEntityRepository extends JpaRepository<ClassEntity, Long> {
    
    // Find classes by mentor
    List<ClassEntity> findByMentor(Mentor mentor);
    
    // Find classes by mentor ID
    List<ClassEntity> findByMentorId(Long mentorId);
    
    // Find classes by category
    List<ClassEntity> findByCategoryContainingIgnoreCase(String category);
    
    // Find classes by title
    List<ClassEntity> findByTitleContainingIgnoreCase(String title);
    
    // Find classes by date range
    List<ClassEntity> findByDateBetween(LocalDate startDate, LocalDate endDate);
    
    // Find upcoming classes
    List<ClassEntity> findByDateGreaterThanEqualOrderByDateAsc(LocalDate date);
    
    // Custom query to find classes with available spots
    @Query("SELECT c FROM ClassEntity c WHERE " +
           "(SELECT COUNT(r) FROM Registration r WHERE r.classEntity = c) < c.maxStudents")
    List<ClassEntity> findClassesWithAvailableSpots();
}
