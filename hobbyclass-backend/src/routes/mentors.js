import express from 'express';
const router = express.Router();

// Mentor profile
router.get('/profile', (req, res) => {
  // TODO: Return mentor profile
  res.json({});
});

// Create a class
router.post('/classes', (req, res) => {
  // TODO: Implement class creation logic
  res.json({ message: 'Class created (placeholder)' });
});

// View all classes by mentor
router.get('/classes', (req, res) => {
  // TODO: Return all classes for this mentor
  res.json([]);
});

export default router;
