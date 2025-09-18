# HobbyClass Backend

This is the Java Spring Boot backend for the HobbyClass platform.

## How to Run

1. Make sure you have Java 17+ and Maven installed.
2. In this directory, run:

   ```sh
   ./mvnw spring-boot:run
   ```
   or
   ```sh
   mvn spring-boot:run
   ```

3. The backend will start on `http://localhost:8080`.

## API Endpoints

- `/api/auth/login` - Login for all users
- `/api/auth/register` - Register new user
- `/api/admin/users` - Admin: manage users
- `/api/admin/mentors` - Admin: manage mentors
- `/api/mentor/classes` - Mentor: manage classes
- `/api/mentor/profile` - Mentor: view profile
- `/api/user/register-class` - User: register for class
- `/api/user/mentors` - User: view mentors
- `/api/user/classes` - User: view classes

## CORS
CORS is enabled for `http://localhost:4200` (the Angular frontend).

## Frontend Integration (Angular)
Use `axios` or `HttpClient` to make requests to `http://localhost:8080/api/...` from your Angular app.

---

> All controller/service/repository/entity files are stubs. Add your business logic as needed.
