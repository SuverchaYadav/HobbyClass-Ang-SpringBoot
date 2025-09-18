import express from 'express';
const router = express.Router();

// Get all classes
router.get('/', (req, res) => {
  // TODO: Return all classes
  res.json([]);
});

// Get class details
router.get('/:id', (req, res) => {
  // TODO: Return class details by id
  res.json({});
});

export default router;
