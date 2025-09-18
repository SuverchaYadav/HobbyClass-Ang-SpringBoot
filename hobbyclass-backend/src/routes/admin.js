import express from 'express';
const router = express.Router();

// Get all users
router.get('/users', (req, res) => {
  // TODO: Return all users
  res.json([]);
});

// Get all mentors
router.get('/mentors', (req, res) => {
  // TODO: Return all mentors
  res.json([]);
});

// Add new user
router.post('/users', (req, res) => {
  // TODO: Add new user
  res.json({ message: 'User added (placeholder)' });
});

// Add new mentor
router.post('/mentors', (req, res) => {
  // TODO: Add new mentor
  res.json({ message: 'Mentor added (placeholder)' });
});

export default router;
