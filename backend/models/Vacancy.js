const mongoose = require('mongoose');

// Schema for job vacancies
const vacancySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  city: {
    type: String,
    required: true,
    trim: true
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 0
  }
});

module.exports = mongoose.model('Vacancy', vacancySchema);
