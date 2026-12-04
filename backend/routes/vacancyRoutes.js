const express = require('express');
const Vacancy = require('../models/Vacancy');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all vacancies, optionally filtered by city
router.get('/', authMiddleware, async (req, res) => {
  try {

    const filter = {
      availableSeats: { $gt: 0 }
    };

    if (req.query.city && req.query.city !== 'all') {
      filter.city = req.query.city;
    }

    const vacancies = await Vacancy.find(filter).sort({ title: 1 });
    res.json(vacancies);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load vacancies.' });
  }
});

// Get unique list of cities for the filter dropdown
router.get('/cities', authMiddleware, async (req, res) => {
  try {
    const cities = await Vacancy.distinct('city');
    cities.sort();
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load cities.' });
  }
});

// Create a new vacancy (basic CRUD)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, company, city, availableSeats } = req.body;
    const vacancy = await Vacancy.create({ title, company, city, availableSeats });
    res.status(201).json(vacancy);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create vacancy.' });
  }
});

module.exports = router;
