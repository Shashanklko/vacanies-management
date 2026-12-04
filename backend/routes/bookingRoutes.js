const express = require('express');
const Booking = require('../models/Booking');
const Vacancy = require('../models/Vacancy');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Book one seat for a vacancy
router.post('/:vacancyId', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const vacancyId = req.params.vacancyId;

    // Check if the user already booked this vacancy
    const existingBooking = await Booking.findOne({ user: userId, vacancy: vacancyId });
    if (existingBooking) {
      return res.status(400).json({ message: 'You have already booked a seat for this vacancy.' });
    }

    // Check if vacancy exists
    const vacancy = await Vacancy.findById(vacancyId);
    if (!vacancy) {
      return res.status(404).json({ message: 'Vacancy not found.' });
    }

    if (vacancy.availableSeats <= 0) {
      return res.status(400).json({ message: 'No seats available for this vacancy.' });
    }

    // Decrease available seats by 1 only if seats > 0
    const updatedVacancy = await Vacancy.findOneAndUpdate(
      { _id: vacancyId, availableSeats: { $gt: 0 } },
      { $inc: { availableSeats: -1 } },
      { new: true }
    );

    if (!updatedVacancy) {
      return res.status(400).json({ message: 'No seats available for this vacancy.' });
    }

    try {
      const booking = await Booking.create({ user: userId, vacancy: vacancyId });
      res.status(201).json({
        message: 'Seat booked successfully.',
        booking,
        vacancy: updatedVacancy
      });
    } catch (bookingError) {
      // Restore seat if duplicate booking happened concurrently
      await Vacancy.findByIdAndUpdate(vacancyId, { $inc: { availableSeats: 1 } });
      return res.status(400).json({ message: 'You have already booked a seat for this vacancy.' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Failed to book seat.' });
  }
});

// Get all bookings of the logged-in user
router.get('/my', authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('vacancy')
      .sort({ bookedAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load your bookings.' });
  }
});

module.exports = router;
