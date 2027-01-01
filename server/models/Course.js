const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  duration: { type: Number, default: 1 }, // hours
  enrolledStudents: { type: Number, required: true },
  color: { type: String, default: '#6366f1' }
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);
