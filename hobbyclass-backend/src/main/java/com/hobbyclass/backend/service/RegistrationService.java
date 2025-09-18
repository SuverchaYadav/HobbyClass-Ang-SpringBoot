package com.hobbyclass.backend.service;

import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.repository.RegistrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class RegistrationService {
    
    @Autowired
    private RegistrationRepository registrationRepository;
    
    // Get all registrations
    public List<Registration> getAllRegistrations() {
        return registrationRepository.findAll();
    }
    
    // Get registration by ID
    public Optional<Registration> getRegistrationById(Long id) {
        return registrationRepository.findById(id);
    }
    
    // Get user's registrations
    public List<Registration> getUserRegistrations(Long userId) {
        return registrationRepository.findByUserId(userId);
    }
    
    // Get class registrations
    public List<Registration> getClassRegistrations(Long classId) {
        return registrationRepository.findByClassEntityId(classId);
    }
    
    // Create registration
    public Registration createRegistration(Registration registration) {
        return registrationRepository.save(registration);
    }
    
    // Delete registration
    public void deleteRegistration(Long id) {
        registrationRepository.deleteById(id);
    }
}
