# Spring Boot Backend Integration Guide

## Overview
This Angular frontend has been updated to integrate seamlessly with your Spring Boot backend. The implementation follows the UI best practices outlined in the UI-implementation-guide.txt.

## Key Features Implemented

### 1. Authentication & Authorization
- **AuthService**: Handles login, register, and logout with JWT token management
- **AuthGuard**: Protects routes based on authentication and user roles
- **GuestGuard**: Prevents authenticated users from accessing login/register pages
- **Role-based Navigation**: Dynamic header navigation based on user role (USER, MENTOR, ADMIN)

### 2. User Roles
- **USER**: Can browse classes, mentors, and book sessions
- **MENTOR**: Can manage their own classes and profile
- **ADMIN**: Can manage all users, classes, and mentors

### 3. Form Validation
- **Login Form**: Email and password validation with error handling
- **Register Form**: Name, email, password, and role validation
- **Error Messaging**: Clear feedback for validation and API errors

### 4. API Integration
- **Environment Configuration**: Separate dev/prod API URLs
- **HTTP Client**: Configured for API communication
- **DataService**: Service for class and mentor data operations

## Backend API Expectations

Your Spring Boot backend should implement these endpoints:

### Authentication Endpoints
```
POST /api/auth/login
Body: { email: string, password: string }
Response: { user: User, token: string }

POST /api/auth/register
Body: { name: string, email: string, password: string, role: string }
Response: { user: User, token: string }
```

### User Model
```java
public class User {
    private String id;
    private String name;
    private String email;
    private String role; // "USER", "MENTOR", "ADMIN"
    // getters and setters
}
```

### Class/Course Endpoints
```
GET /api/classes
GET /api/classes/{id}
Response: { id: string, name: string, image: string, enrolledCount: number, description: string }
```

### Mentor Endpoints
```
GET /api/mentors
GET /api/mentors/{id}
Response: { id: string, name: string, role: string, bio: string, image: string, rating: number, enrolledCount: number, classesCount: number }
```

### Admin Endpoints
```
GET /api/admin/users
POST /api/admin/users
PUT /api/admin/users/{id}
DELETE /api/admin/users/{id}
Response: User management operations (admin role required)
```

### Security & Role-based Access
Implement role-based security in your Spring Boot backend:

```java
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        // Return all users
    }
    
    @PostMapping("/users")
    public ResponseEntity<User> createUser(@RequestBody CreateUserRequest request) {
        // Create new user
    }
    
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        // Delete user
    }
}
```

## Configuration Required

### 1. CORS Configuration
Your Spring Boot backend must allow CORS for the Angular development server:

```java
@Configuration
@EnableWebMvc
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200") // Angular dev server
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

### 2. JWT Token Configuration
The frontend expects JWT tokens to be returned in the response body. Implement JWT authentication in your Spring Boot app:

```java
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        // Authenticate user
        // Generate JWT token
        return ResponseEntity.ok(new AuthResponse(user, token));
    }
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        // Create user
        // Generate JWT token
        return ResponseEntity.ok(new AuthResponse(user, token));
    }
}
```

### 3. Static Assets
Serve images from a static directory accessible at `/assets/*`:

```java
@Configuration
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/assets/**")
                .addResourceLocations("classpath:/static/assets/");
    }
}
```

## Frontend Configuration

### 1. Environment Files
Update the API URL in the environment files:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};

// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiUrl: 'https://your-production-domain.com/api'
};
```

### 2. Proxy Configuration (Optional)
For development, you can create a proxy configuration to avoid CORS issues:

```json
// proxy.conf.json
{
  "/api/*": {
    "target": "http://localhost:8080",
    "secure": true,
    "changeOrigin": true
  }
}
```

Then update package.json:
```json
"start": "ng serve --proxy-config proxy.conf.json"
```

## Security Considerations

1. **JWT Token Storage**: Tokens are stored in localStorage. Consider using httpOnly cookies for production.
2. **Input Validation**: Frontend validation is implemented, but ensure backend validation as well.
3. **Error Handling**: API errors are handled gracefully with user-friendly messages.
4. **Route Protection**: All sensitive routes are protected by guards.

## Testing

1. Start your Spring Boot backend on port 8080
2. Start the Angular frontend: `npm start`
3. Test different user roles with these credentials:
   - **Admin:** admin@hobby.com / admin123
   - **Student:** user@hobby.com / user123  
   - **Mentor:** mentor@hobby.com / mentor123
4. Test authentication flows
5. Verify role-based navigation
6. Test admin user management features
7. Test API integration

## Next Steps

1. Implement the missing backend endpoints
2. Add more specific role-based components (admin dashboard, mentor profile, etc.)
3. Implement file upload for profile images
4. Add real-time features (WebSocket for notifications)
5. Implement email verification and password reset

## Notes

- The frontend includes mock data that can be removed once the backend is fully implemented
- Error handling is comprehensive and user-friendly
- The design is responsive and follows the original styling
- All forms include proper validation and loading states
