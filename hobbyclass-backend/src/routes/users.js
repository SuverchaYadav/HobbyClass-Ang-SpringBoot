import express from 'express';
const router = express.Router();

// Mock user database (replace with real database)
const users = [];
let userIdCounter = 1;

// Register user
router.post('/register', (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if user already exists
    const existingUser = users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }
    
    // Create new user
    const newUser = {
      id: userIdCounter++,
      name,
      email,
      password, // In production, hash this password
      role: role || 'USER'
    };
    
    users.push(newUser);
    
    // Return user data without password and a mock token
    const { password: _, ...userWithoutPassword } = newUser;
    const response = {
      user: userWithoutPassword,
      token: `mock-jwt-token-${newUser.id}`
    };
    
    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

// Login user
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Check password (in production, compare hashed passwords)
    if (user.password !== password) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Return user data without password and a mock token
    const { password: _, ...userWithoutPassword } = user;
    const response = {
      user: userWithoutPassword,
      token: `mock-jwt-token-${user.id}`
    };
    
    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

// Get all mentors
router.get('/mentors', (req, res) => {
  const mentors = users.filter(user => user.role === 'MENTOR');
  res.json(mentors.map(({ password, ...mentor }) => mentor));
});

// Register for a class
router.post('/register-class', (req, res) => {
  // TODO: Implement class registration logic
  res.json({ message: 'Class registration (placeholder)' });
});

export default router;
