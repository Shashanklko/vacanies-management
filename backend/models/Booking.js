const mongoose = require('mongoose');

// Schema to store seat bookings by users
const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vacancy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vacancy',
    required: true
  },
  bookedAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent the same user from booking the same vacancy twice
bookingSchema.index({ user: 1, vacancy: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
