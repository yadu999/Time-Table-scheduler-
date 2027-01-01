const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Teacher = require('../models/Teacher');
const Room = require('../models/Room');
const Timetable = require('../models/Timetable');
const { runCSP } = require('../csp/scheduler');

// POST /api/timetable/generate — run CSP and persist result
router.post('/generate', async (req, res) => {
  try {
    const [courses, teachers, rooms] = await Promise.all([
      Course.find(),
      Teacher.find(),
      Room.find()
    ]);

    if (courses.length === 0) {
      return res.status(400).json({ error: 'No courses found. Please add courses first.' });
    }
    if (rooms.length === 0) {
      return res.status(400).json({ error: 'No rooms found. Please add rooms first.' });
    }

    const { assignments, unscheduled } = runCSP(courses, teachers, rooms);

    const status = unscheduled.length === 0
      ? 'success'
      : assignments.length === 0 ? 'failed' : 'partial';

    const timetable = new Timetable({
      assignments,
      status,
      totalCourses: courses.length,
      scheduledCourses: assignments.length,
      unscheduledCourses: unscheduled
    });

    await timetable.save();
    res.json(timetable);
  } catch (err) {
    console.error('CSP Error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/timetable — get most recent timetable
router.get('/', async (req, res) => {
  try {
    const timetable = await Timetable.findOne().sort({ createdAt: -1 });
    if (!timetable) return res.json(null);
    res.json(timetable);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/timetable/all — get all saved timetables
router.get('/all', async (req, res) => {
  try {
    const timetables = await Timetable.find().sort({ createdAt: -1 }).limit(10);
    res.json(timetables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/timetable/:id
router.delete('/:id', async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    res.json({ message: 'Timetable deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
