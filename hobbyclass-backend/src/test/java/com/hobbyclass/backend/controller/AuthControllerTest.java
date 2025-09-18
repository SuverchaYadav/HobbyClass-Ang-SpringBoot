package com.hobbyclass.backend.controller;

import com.hobbyclass.backend.entity.User;
import com.hobbyclass.backend.entity.Mentor;
import com.hobbyclass.backend.entity.Admin;
import com.hobbyclass.backend.service.UserService;
import com.hobbyclass.backend.service.MentorService;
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

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@ActiveProfiles("test")
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserService userService;

    @MockBean
    private MentorService mentorService;

    @MockBean
    private AdminService adminService;

    @Autowired
    private ObjectMapper objectMapper;

    private User testUser;
    private Mentor testMentor;
    private Admin testAdmin;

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

        testAdmin = new Admin();
        testAdmin.setId(1L);
        testAdmin.setName("Test Admin");
        testAdmin.setEmail("admin@test.com");
        testAdmin.setPassword("password123");
    }

    @Test
    void testLoginUser_Success() throws Exception {
        // Given
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("email", "user@test.com");
        loginRequest.put("password", "password123");
        loginRequest.put("role", "USER");

        when(userService.authenticateUser("user@test.com", "password123"))
                .thenReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Login successful"))
                .andExpect(jsonPath("$.user.email").value("user@test.com"))
                .andExpect(jsonPath("$.user.role").value("USER"));
    }

    @Test
    void testLoginMentor_Success() throws Exception {
        // Given
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("email", "mentor@test.com");
        loginRequest.put("password", "password123");
        loginRequest.put("role", "MENTOR");

        when(mentorService.authenticateMentor("mentor@test.com", "password123"))
                .thenReturn(Optional.of(testMentor));

        // When & Then
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Login successful"))
                .andExpect(jsonPath("$.mentor.email").value("mentor@test.com"));
    }

    @Test
    void testLoginAdmin_Success() throws Exception {
        // Given
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("email", "admin@test.com");
        loginRequest.put("password", "password123");
        loginRequest.put("role", "ADMIN");

        when(adminService.authenticateAdmin("admin@test.com", "password123"))
                .thenReturn(Optional.of(testAdmin));

        // When & Then
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Login successful"))
                .andExpect(jsonPath("$.admin.email").value("admin@test.com"));
    }

    @Test
    void testLogin_InvalidCredentials() throws Exception {
        // Given
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("email", "user@test.com");
        loginRequest.put("password", "wrongpassword");
        loginRequest.put("role", "USER");

        when(userService.authenticateUser("user@test.com", "wrongpassword"))
                .thenReturn(Optional.empty());

        // When & Then
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid credentials"));
    }

    @Test
    void testLogin_MissingFields() throws Exception {
        // Given
        Map<String, String> loginRequest = new HashMap<>();
        loginRequest.put("email", "user@test.com");
        // Missing password and role

        // When & Then
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Email, password, and role are required"));
    }

    @Test
    void testRegisterUser_Success() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New User");
        registerRequest.put("email", "newuser@test.com");
        registerRequest.put("password", "password123");
        registerRequest.put("role", "USER");

        when(userService.createUser(any(User.class))).thenReturn(testUser);

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Registration successful"))
                .andExpect(jsonPath("$.user.email").value("user@test.com"));
    }

    @Test
    void testRegisterMentor_Success() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New Mentor");
        registerRequest.put("email", "newmentor@test.com");
        registerRequest.put("password", "password123");
        registerRequest.put("role", "MENTOR");
        registerRequest.put("expertise", "Pottery");

        when(mentorService.createMentor(any(Mentor.class))).thenReturn(testMentor);

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Registration successful"))
                .andExpect(jsonPath("$.mentor.email").value("mentor@test.com"));
    }

    @Test
    void testRegisterAdmin_Success() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New Admin");
        registerRequest.put("email", "newadmin@test.com");
        registerRequest.put("password", "password123");
        registerRequest.put("role", "ADMIN");

        when(adminService.createAdmin(any(Admin.class))).thenReturn(testAdmin);

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Registration successful"))
                .andExpect(jsonPath("$.admin.email").value("admin@test.com"));
    }

    @Test
    void testRegister_EmailAlreadyExists() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New User");
        registerRequest.put("email", "existing@test.com");
        registerRequest.put("password", "password123");
        registerRequest.put("role", "USER");

        when(userService.createUser(any(User.class)))
                .thenThrow(new RuntimeException("Email already exists"));

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Email already exists"));
    }

    @Test
    void testRegister_MissingFields() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New User");
        // Missing email, password, and role

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Name, email, password, and role are required"));
    }

    @Test
    void testRegister_InvalidRole() throws Exception {
        // Given
        Map<String, String> registerRequest = new HashMap<>();
        registerRequest.put("name", "New User");
        registerRequest.put("email", "newuser@test.com");
        registerRequest.put("password", "password123");
        registerRequest.put("role", "INVALID_ROLE");

        // When & Then
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid role. Must be USER, MENTOR, or ADMIN"));
    }
}