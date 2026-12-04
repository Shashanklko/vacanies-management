const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Vacancy = require('./models/Vacancy');
const authRoutes = require('./routes/authRoutes');
const vacancyRoutes = require('./routes/vacancyRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/vacancies', vacancyRoutes);
app.use('/api/bookings', bookingRoutes);

// Seed sample vacancies (4 companies with 4-5 vacancies each) if database has none
async function seedVacancies() {
  const count = await Vacancy.countDocuments();
  if (count === 0) {
    await Vacancy.insertMany([
      // TCS (5 vacancies)
      { title: 'Software Developer', company: 'TCS', city: 'Lucknow', availableSeats: 12 },
      { title: 'Java Developer', company: 'TCS', city: 'Bangalore', availableSeats: 6 },
      { title: 'Cloud Engineer', company: 'TCS', city: 'Pune', availableSeats: 5 },
      { title: 'QA Tester', company: 'TCS', city: 'Delhi', availableSeats: 8 },
      { title: 'DevOps Engineer', company: 'TCS', city: 'Mumbai', availableSeats: 3 },

      // Infosys (4 vacancies)
      { title: 'Java Developer', company: 'Infosys', city: 'Bangalore', availableSeats: 5 },
      { title: 'Full Stack Developer', company: 'Infosys', city: 'Pune', availableSeats: 7 },
      { title: 'Data Analyst', company: 'Infosys', city: 'Mumbai', availableSeats: 4 },
      { title: 'UI/UX Designer', company: 'Infosys', city: 'Delhi', availableSeats: 0 },

      // Wipro (5 vacancies)
      { title: 'Frontend Developer', company: 'Wipro', city: 'Delhi', availableSeats: 8 },
      { title: 'React Developer', company: 'Wipro', city: 'Bangalore', availableSeats: 6 },
      { title: 'Python Developer', company: 'Wipro', city: 'Lucknow', availableSeats: 4 },
      { title: 'Database Administrator', company: 'Wipro', city: 'Pune', availableSeats: 3 },
      { title: 'Support Engineer', company: 'Wipro', city: 'Mumbai', availableSeats: 9 },

      // HCL (4 vacancies)
      { title: 'Backend Developer', company: 'HCL', city: 'Bangalore', availableSeats: 4 },
      { title: 'Node.js Developer', company: 'HCL', city: 'Lucknow', availableSeats: 6 },
      { title: 'Network Engineer', company: 'HCL', city: 'Delhi', availableSeats: 5 },
      { title: 'Security Analyst', company: 'HCL', city: 'Pune', availableSeats: 2 }
    ]);
    console.log('Sample vacancies added to MongoDB.');
  }
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await seedVacancies();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection error:', error.message);
  });
