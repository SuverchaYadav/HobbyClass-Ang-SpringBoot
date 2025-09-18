package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.ClassEntity;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.Registration;
import com.hobbyclass.backend.service.ClassEntityService;
import com.hobbyclass.backend.service.MentorService;
import com.hobbyclass.backend.service.RegistrationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(MentorController.class)
@ActiveProfiles("test")
public class MentorControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ClassEntityService classEntityService;

    @MockBean
    private MentorService mentorService;

    @MockBean
    private RegistrationService registrationService;

    @Autowired
    private ObjectMapper objectMapper;

    private ClassEntity testClass;
    private Mentor testMentor;
    private Registration testRegistration;

    @BeforeEach
    void setUp() {
        testMentor = new Mentor();
        testMentor.setId(1L);
        testMentor.setName("Test Mentor");
        testMentor.setEmail("mentor@test.com");
        testMentor.setExpertise("Painting");
        testMentor.setProfileDescription("Expert in painting techniques");

        testClass = new ClassEntity();
        testClass.setId(1L);
        testClass.setTitle("Painting Basics");
        testClass.setDescription("Learn the basics of painting");
        testClass.setCategory("Art");
        testClass.setMentor(testMentor);

        testRegistration = new Registration();
        testRegistration.setId(1L);
        testRegistration.setClassEntity(testClass);
    }

    @Test
    void testCreateClass_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("title", "New Painting Class");
        request.put("description", "Advanced painting techniques");
        request.put("category", "Art");
        request.put("mentorId", "1");

        when(classEntityService.createClass(any(ClassEntity.class))).thenReturn(testClass);

        // When & Then
        mockMvc.perform(post("/api/mentor/classes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Class created successfully"))
                .andExpect(jsonPath("$.classEntity.title").value("Painting Basics"));
    }

    @Test
    void testCreateClass_MissingFields() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("title", "New Class");
        // Missing other required fields

        // When & Then
        mockMvc.perform(post("/api/mentor/classes")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Title, description, category, and mentor ID are required"));
    }

    @Test
    void testUpdateClass_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("title", "Updated Class Title");
        request.put("description", "Updated description");
        request.put("category", "Art");

        when(classEntityService.getClassById(1L)).thenReturn(Optional.of(testClass));
        when(classEntityService.updateClass(any(ClassEntity.class))).thenReturn(testClass);

        // When & Then
        mockMvc.perform(put("/api/mentor/classes/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Class updated successfully"));
    }

    @Test
    void testUpdateClass_NotFound() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("title", "Updated Class Title");

        when(classEntityService.getClassById(1L)).thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(put("/api/mentor/classes/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Class not found"));
    }

    @Test
    void testDeleteClass_Success() throws Exception {
        // Given
        when(classEntityService.getClassById(1L)).thenReturn(Optional.of(testClass));

        // When & Then
        mockMvc.perform(delete("/api/mentor/classes/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Class deleted successfully"));
    }

    @Test
    void testDeleteClass_NotFound() throws Exception {
        // Given
        when(classEntityService.getClassById(1L)).thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(delete("/api/mentor/classes/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Class not found"));
    }

    @Test
    void testGetMentorClasses_Success() throws Exception {
        // Given
        List<ClassEntity> classes = Arrays.asList(testClass);
        when(classEntityService.getClassesByMentorId(1L)).thenReturn(classes);

        // When & Then
        mockMvc.perform(get("/api/mentor/classes/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.classes").isArray())
                .andExpect(jsonPath("$.classes[0].title").value("Painting Basics"));
    }

    @Test
    void testGetMentorProfile_Success() throws Exception {
        // Given
        when(mentorService.getMentorById(1L)).thenReturn(Optional.of(testMentor));

        // When & Then
        mockMvc.perform(get("/api/mentor/profile/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.mentor.name").value("Test Mentor"))
                .andExpect(jsonPath("$.mentor.expertise").value("Painting"));
    }

    @Test
    void testGetMentorProfile_NotFound() throws Exception {
        // Given
        when(mentorService.getMentorById(1L)).thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/api/mentor/profile/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Mentor not found"));
    }

    @Test
    void testUpdateMentorProfile_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "Updated Mentor");
        request.put("expertise", "Advanced Painting");
        request.put("profileDescription", "Updated description");

        when(mentorService.getMentorById(1L)).thenReturn(Optional.of(testMentor));
        when(mentorService.updateMentor(any(Mentor.class))).thenReturn(testMentor);

        // When & Then
        mockMvc.perform(put("/api/mentor/profile/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Profile updated successfully"));
    }

    @Test
    void testGetClassRegistrations_Success() throws Exception {
        // Given
        List<Registration> registrations = Arrays.asList(testRegistration);
        when(registrationService.getClassRegistrations(1L)).thenReturn(registrations);

        // When & Then
        mockMvc.perform(get("/api/mentor/classes/1/registrations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.registrations").isArray());
    }

    @Test
    void testGetMentorRegistrations_Success() throws Exception {
        // Given
        List<Registration> registrations = Arrays.asList(testRegistration);
        when(registrationService.getClassRegistrations(anyLong())).thenReturn(registrations);
        when(classEntityService.getClassesByMentorId(1L)).thenReturn(Arrays.asList(testClass));

        // When & Then
        mockMvc.perform(get("/api/mentor/registrations/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.registrations").isArray());
    }
}