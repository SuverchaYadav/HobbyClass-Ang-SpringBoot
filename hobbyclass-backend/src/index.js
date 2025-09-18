import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors({ origin: 'http://localhost:4200', credentials: true }));
app.use(express.json());

// Routes
import userRoutes from './routes/users.js';
import mentorRoutes from './routes/mentors.js';
import classRoutes from './routes/classes.js';
import adminRoutes from './routes/admin.js';

app.use('/api/users', userRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
  res.send('HobbyClass Backend API');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
