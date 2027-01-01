const mongoose = require('mongoose');

const TeacherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  department: { type: String, default: 'General' },
  availableSlots: {
    type: [String],
    default: [
      'Monday-09:00', 'Monday-11:00', 'Monday-14:00',
      'Tuesday-09:00', 'Tuesday-11:00', 'Tuesday-14:00',
      'Wednesday-09:00', 'Wednesday-11:00', 'Wednesday-14:00',
      'Thursday-09:00', 'Thursday-11:00', 'Thursday-14:00',
      'Friday-09:00', 'Friday-11:00'
    ]
  }
}, { timestamps: true });

module.exports = mongoose.model('Teacher', TeacherSchema);
