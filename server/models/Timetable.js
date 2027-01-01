const mongoose = require('mongoose');

const AssignmentSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  courseName: String,
  courseCode: String,
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  teacherName: String,
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  roomName: String,
  timeslot: String,   // e.g. "Monday-09:00"
  day: String,
  time: String,
  color: String
});

const TimetableSchema = new mongoose.Schema({
  assignments: [AssignmentSchema],
  status: { type: String, enum: ['success', 'partial', 'failed'], default: 'success' },
  generatedAt: { type: Date, default: Date.now },
  totalCourses: Number,
  scheduledCourses: Number,
  unscheduledCourses: [String]
}, { timestamps: true });

module.exports = mongoose.model('Timetable', TimetableSchema);
