package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.service.AdminService;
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

@WebMvcTest(AdminController.class)
@ActiveProfiles("test")
public class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdminService adminService;

    @Autowired
    private ObjectMapper objectMapper;

    private User testUser;
    private Mentor testMentor;

    @BeforeEach
    void setUp() {
        testUser = new User();
        testUser.setId(1L);
        testUser.setName("Test User");
        testUser.setEmail("user@test.com");
        testUser.setPassword("password123");
        testUser.setRole("USER");

        testMentor = new Mentor();
        testMentor.setId(1L);
        testMentor.setName("Test Mentor");
        testMentor.setEmail("mentor@test.com");
        testMentor.setPassword("password123");
        testMentor.setExpertise("Painting");
        testMentor.setProfileDescription("Expert painter");
    }

    @Test
    void testGetDashboardStatistics_Success() throws Exception {
        // Given
        when(adminService.getTotalUsers()).thenReturn(10L);
        when(adminService.getTotalMentors()).thenReturn(5L);
        when(adminService.getTotalAdmins()).thenReturn(2L);

        // When & Then
        mockMvc.perform(get("/api/admin/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.statistics.totalUsers").value(10))
                .andExpect(jsonPath("$.statistics.totalMentors").value(5))
                .andExpect(jsonPath("$.statistics.totalAdmins").value(2));
    }

    @Test
    void testGetAllUsers_Success() throws Exception {
        // Given
        List<User> users = Arrays.asList(testUser);
        when(adminService.getAllUsers()).thenReturn(users);

        // When & Then
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.users").isArray())
                .andExpect(jsonPath("$.users[0].name").value("Test User"))
                .andExpect(jsonPath("$.users[0].email").value("user@test.com"));
    }

    @Test
    void testGetUserById_Success() throws Exception {
        // Given
        when(adminService.getUserById(1L)).thenReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(get("/api/admin/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.user.name").value("Test User"))
                .andExpect(jsonPath("$.user.email").value("user@test.com"));
    }

    @Test
    void testGetUserById_NotFound() throws Exception {
        // Given
        when(adminService.getUserById(1L)).thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/api/admin/users/1"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("User not found"));
    }

    @Test
    void testCreateUser_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "New User");
        request.put("email", "newuser@test.com");
        request.put("password", "password123");

        when(adminService.createUser(any(User.class))).thenReturn(testUser);

        // When & Then
        mockMvc.perform(post("/api/admin/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User created successfully"))
                .andExpect(jsonPath("$.user.name").value("Test User"));
    }

    @Test
    void testCreateUser_EmailExists() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "New User");
        request.put("email", "existing@test.com");
        request.put("password", "password123");

        when(adminService.createUser(any(User.class)))
                .thenThrow(new RuntimeException("Email already exists"));

        // When & Then
        mockMvc.perform(post("/api/admin/users")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Email already exists"));
    }

    @Test
    void testUpdateUser_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "Updated User");
        request.put("email", "updated@test.com");

        when(adminService.getUserById(1L)).thenReturn(Optional.of(testUser));
        when(adminService.updateUser(any(User.class))).thenReturn(testUser);

        // When & Then
        mockMvc.perform(put("/api/admin/users/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User updated successfully"));
    }

    @Test
    void testDeleteUser_Success() throws Exception {
        // Given
        when(adminService.getUserById(1L)).thenReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(delete("/api/admin/users/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("User deleted successfully"));
    }

    @Test
    void testSearchUsers_Success() throws Exception {
        // Given
        List<User> users = Arrays.asList(testUser);
        when(adminService.searchUsersByEmail("test")).thenReturn(users);

        // When & Then
        mockMvc.perform(get("/api/admin/users/search")
                .param("email", "test"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.users").isArray())
                .andExpect(jsonPath("$.users[0].email").value("user@test.com"));
    }

    @Test
    void testGetAllMentors_Success() throws Exception {
        // Given
        List<Mentor> mentors = Arrays.asList(testMentor);
        when(adminService.getAllMentors()).thenReturn(mentors);

        // When & Then
        mockMvc.perform(get("/api/admin/mentors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.mentors").isArray())
                .andExpect(jsonPath("$.mentors[0].name").value("Test Mentor"))
                .andExpect(jsonPath("$.mentors[0].expertise").value("Painting"));
    }

    @Test
    void testCreateMentor_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "New Mentor");
        request.put("email", "newmentor@test.com");
        request.put("password", "password123");
        request.put("expertise", "Photography");
        request.put("profileDescription", "Expert photographer");

        when(adminService.createMentor(any(Mentor.class))).thenReturn(testMentor);

        // When & Then
        mockMvc.perform(post("/api/admin/mentors")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Mentor created successfully"))
                .andExpect(jsonPath("$.mentor.name").value("Test Mentor"));
    }

    @Test
    void testUpdateMentor_Success() throws Exception {
        // Given
        Map<String, String> request = new HashMap<>();
        request.put("name", "Updated Mentor");
        request.put("email", "updated@test.com");
        request.put("expertise", "Advanced Painting");

        when(adminService.getMentorById(1L)).thenReturn(Optional.of(testMentor));
        when(adminService.updateMentor(any(Mentor.class))).thenReturn(testMentor);

        // When & Then
        mockMvc.perform(put("/api/admin/mentors/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Mentor updated successfully"));
    }

    @Test
    void testDeleteMentor_Success() throws Exception {
        // Given
        when(adminService.getMentorById(1L)).thenReturn(Optional.of(testMentor));

        // When & Then
        mockMvc.perform(delete("/api/admin/mentors/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Mentor deleted successfully"));
    }

    @Test
    void testSearchMentors_Success() throws Exception {
        // Given
        List<Mentor> mentors = Arrays.asList(testMentor);
        when(adminService.searchMentorsByEmail("test")).thenReturn(mentors);

        // When & Then
        mockMvc.perform(get("/api/admin/mentors/search")
                .param("email", "test"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.mentors").isArray())
                .andExpect(jsonPath("$.mentors[0].email").value("mentor@test.com"));
    }
}