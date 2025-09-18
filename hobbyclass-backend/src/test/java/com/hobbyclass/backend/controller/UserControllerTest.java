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

@WebMvcTest(UserController.class)
@ActiveProfiles("test")
public class UserControllerTest {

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

    private ClassEntity testClass1;
    private ClassEntity testClass2;
    private Mentor testMentor;
    private Registration testRegistration;

    @BeforeEach
    void setUp() {
        testMentor = new Mentor();
        testMentor.setId(1L);
        testMentor.setName("Test Mentor");
        testMentor.setEmail("mentor@test.com");
        testMentor.setExpertise("Painting");

        testClass1 = new ClassEntity();
        testClass1.setId(1L);
        testClass1.setTitle("Painting Basics");
        testClass1.setDescription("Learn the basics of painting");
        testClass1.setCategory("Art");
        testClass1.setMentor(testMentor);

        testClass2 = new ClassEntity();
        testClass2.setId(2L);
        testClass2.setTitle("Advanced Pottery");
        testClass2.setDescription("Advanced pottery techniques");
        testClass2.setCategory("Craft");
        testClass2.setMentor(testMentor);

        testRegistration = new Registration();
        testRegistration.setId(1L);
        testRegistration.setClassEntity(testClass1);
    }

    @Test
    void testGetAllClasses_Success() throws Exception {
        // Given
        List<ClassEntity> classes = Arrays.asList(testClass1, testClass2);
        when(classEntityService.getAllClasses()).thenReturn(classes);

        // When & Then
        mockMvc.perform(get("/api/user/classes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.classes").isArray())
                .andExpect(jsonPath("$.classes[0].title").value("Painting Basics"))
                .andExpect(jsonPath("$.classes[1].title").value("Advanced Pottery"));
    }

    @Test
    void testGetAllClasses_EmptyList() throws Exception {
        // Given
        when(classEntityService.getAllClasses()).thenReturn(Arrays.asList());

        // When & Then
        mockMvc.perform(get("/api/user/classes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.classes").isArray())
                .andExpect(jsonPath("$.classes").isEmpty());
    }

    @Test
    void testRegisterForClass_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("userId", "1");

        when(registrationService.createRegistration(any(Registration.class))).thenReturn(testRegistration);

        // When & Then
        mockMvc.perform(post("/api/user/classes/1/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Successfully registered for class"))
                .andExpect(jsonPath("$.registration").exists());
    }

    @Test
    void testRegisterForClass_AlreadyRegistered() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("userId", "1");

        when(registrationService.createRegistration(any(Registration.class)))
                .thenThrow(new RuntimeException("User already registered for this class"));

        // When & Then
        mockMvc.perform(post("/api/user/classes/1/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("User already registered for this class"));
    }

    @Test
    void testRegisterForClass_MissingUserId() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        // Missing userId

        // When & Then
        mockMvc.perform(post("/api/user/classes/1/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("User ID is required"));
    }

    @Test
    void testGetUserRegistrations_Success() throws Exception {
        // Given
        List<Registration> registrations = Arrays.asList(testRegistration);
        when(registrationService.getUserRegistrations(1L)).thenReturn(registrations);

        // When & Then
        mockMvc.perform(get("/api/user/registrations/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.registrations").isArray())
                .andExpect(jsonPath("$.registrations[0].classEntity.title").value("Painting Basics"));
    }

    @Test
    void testGetUserRegistrations_EmptyList() throws Exception {
        // Given
        when(registrationService.getUserRegistrations(1L)).thenReturn(Arrays.asList());

        // When & Then
        mockMvc.perform(get("/api/user/registrations/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.registrations").isArray())
                .andExpect(jsonPath("$.registrations").isEmpty());
    }

    @Test
    void testGetAllMentors_Success() throws Exception {
        // Given
        List<Mentor> mentors = Arrays.asList(testMentor);
        when(mentorService.getAllMentors()).thenReturn(mentors);

        // When & Then
        mockMvc.perform(get("/api/user/mentors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.mentors").isArray())
                .andExpect(jsonPath("$.mentors[0].name").value("Test Mentor"))
                .andExpect(jsonPath("$.mentors[0].expertise").value("Painting"));
    }

    @Test
    void testGetMentorById_Success() throws Exception {
        // Given
        when(mentorService.getMentorById(1L)).thenReturn(Optional.of(testMentor));

        // When & Then
        mockMvc.perform(get("/api/user/mentors/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.mentor.name").value("Test Mentor"))
                .andExpect(jsonPath("$.mentor.expertise").value("Painting"));
    }

    @Test
    void testGetMentorById_NotFound() throws Exception {
        // Given
        when(mentorService.getMentorById(1L)).thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/api/user/mentors/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Mentor not found"));
    }

    @Test
    void testSearchClasses_Success() throws Exception {
        // Given
        List<ClassEntity> classes = Arrays.asList(testClass1);
        when(classEntityService.searchByTitle("Painting")).thenReturn(classes);

        // When & Then
        mockMvc.perform(get("/api/user/classes/search")
                .param("query", "Painting"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.classes").isArray())
                .andExpect(jsonPath("$.classes[0].title").value("Painting Basics"));
    }

    @Test
    void testSearchClasses_NoResults() throws Exception {
        // Given
        when(classEntityService.searchByTitle("NonExistent")).thenReturn(Arrays.asList());

        // When & Then
        mockMvc.perform(get("/api/user/classes/search")
                .param("query", "NonExistent"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.classes").isArray())
                .andExpect(jsonPath("$.classes").isEmpty());
    }

    @Test
    void testSearchClasses_MissingQuery() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/user/classes/search"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Search query is required"));
    }
}