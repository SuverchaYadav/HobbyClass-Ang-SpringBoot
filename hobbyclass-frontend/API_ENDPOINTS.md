# API Endpoints Documentation for Hobby Class Website

This document describes the recommended backend API endpoints for the Hobby Class Angular website. These endpoints are designed to support all major features and UI components observed in the frontend code. The endpoints are RESTful and can be implemented using any backend technology (Node.js, Django, etc.).

## 1. Authentication

### POST `/api/auth/login`
- **Description:** Authenticate a user and return a JWT token.
- **Request Body:**
  - `email`: string
  - `password`: string
- **Response:**
  - `token`: string
  - `user`: { id, name, email, role }

### POST `/api/auth/register`
- **Description:** Register a new user.
- **Request Body:**
  - `name`: string
  - `email`: string
  - `password`: string
- **Response:**
  - `user`: { id, name, email, role }
  - `token`: string

## 2. Classes & Courses

### GET `/api/classes`
- **Description:** Get a list of all available classes (calligraphy, pottery, painting, etc.).
- **Query Params:**
  - `filter`: string (optional, e.g., 'popular', 'trending', 'just-added')
- **Response:**
  - `classes`: Array of { id, name, image, enrolledCount, description }

### GET `/api/classes/:id`
- **Description:** Get details of a specific class.
- **Response:**
  - `class`: { id, name, image, enrolledCount, description, mentors }

## 3. Mentors

### GET `/api/mentors`
- **Description:** Get a list of all mentors.
- **Response:**
  - `mentors`: Array of { id, name, role, bio, image, rating, enrolledCount, classes }

### GET `/api/mentors/:id`
- **Description:** Get details of a specific mentor.
- **Response:**
  - `mentor`: { id, name, role, bio, image, rating, enrolledCount, classes, stats }

## 4. Booking & Sessions

### POST `/api/sessions/book`
- **Description:** Book a session with a mentor.
- **Request Body:**
  - `mentorId`: string
  - `userId`: string
  - `classId`: string
  - `dateTime`: string
- **Response:**
  - `session`: { id, mentorId, userId, classId, dateTime, status }

### GET `/api/sessions/user/:userId`
- **Description:** Get all sessions booked by a user.
- **Response:**
  - `sessions`: Array of { id, mentorId, classId, dateTime, status }

## 5. Ratings & Reviews

### POST `/api/classes/:id/review`
- **Description:** Add a review for a class.
- **Request Body:**
  - `userId`: string
  - `rating`: number
  - `comment`: string
- **Response:**
  - `review`: { id, userId, rating, comment, date }

### GET `/api/classes/:id/reviews`
- **Description:** Get all reviews for a class.
- **Response:**
  - `reviews`: Array of { id, userId, rating, comment, date }

## 6. Admin Management

### GET `/api/admin/users`
- **Description:** Get all users (admin only).
- **Headers:** Authorization: Bearer {token}
- **Response:**
  - `users`: Array of { id, name, email, role, createdAt, status }

### POST `/api/admin/users`
- **Description:** Create a new user (admin only).
- **Headers:** Authorization: Bearer {token}
- **Request Body:**
  - `name`: string
  - `email`: string
  - `password`: string
  - `role`: string ("USER", "MENTOR", "ADMIN")
- **Response:**
  - `user`: { id, name, email, role }

### PUT `/api/admin/users/:id`
- **Description:** Update user details (admin only).
- **Headers:** Authorization: Bearer {token}
- **Request Body:**
  - `name`: string (optional)
  - `email`: string (optional)
  - `role`: string (optional)
- **Response:**
  - `user`: { id, name, email, role }

### DELETE `/api/admin/users/:id`
- **Description:** Delete a user (admin only).
- **Headers:** Authorization: Bearer {token}
- **Response:**
  - `message`: string

## 7. Miscellaneous

### GET `/api/assets/:filename`
- **Description:** Serve static assets (images, etc.) from the assets folder.
- **Response:**
  - Image or file content

---

## Admin Access
To test admin functionality, use these credentials:
- **Email:** admin@hobby.com
- **Password:** admin123

## Test Credentials
For testing different user roles:

### Admin User
- **Email:** admin@hobby.com
- **Password:** admin123
- **Access:** Full admin dashboard, user management

### Regular User (Student)
- **Email:** user@hobby.com  
- **Password:** user123
- **Access:** Browse classes, view mentors, book sessions

### Mentor User
- **Email:** mentor@hobby.com
- **Password:** mentor123
- **Access:** Manage profile, view classes, mentor features

## Notes
- All endpoints should return appropriate error codes and messages for failed requests.
- Authentication endpoints should use JWT for session management.
- Admin endpoints require valid JWT token with ADMIN role.
- Endpoints can be extended for analytics, reporting, etc.
- Static assets (images) should be served from `/assets` or `/public` as configured in `angular.json`.

---

This documentation can be used as a reference for backend code generation and integration with the Angular frontend.
