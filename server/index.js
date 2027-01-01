require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const courseRoutes = require('./routes/courses');
const teacherRoutes = require('./routes/teachers');
const roomRoutes = require('./routes/rooms');
const timetableRoutes = require('./routes/timetable');

const app = express();

// Core middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// ─── Health check — always responds, no DB needed ─────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    dbState: mongoose.connection.readyState,
    // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting
    dbStateLabel: ['disconnected','connected','connecting','disconnecting'][mongoose.connection.readyState] || 'unknown',
    mongoUri: process.env.MONGO_URI
      ? process.env.MONGO_URI.replace(/:([^@]+)@/, ':***@')
      : 'NOT SET'
  });
});

// ─── MongoDB connection — promise cached across warm invocations ───────────────
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/scheduler';
let connectionPromise = null;

function getConnection() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connectionPromise) {
    console.log('Connecting to MongoDB:', MONGO_URI.replace(/:([^@]+)@/, ':***@'));
    connectionPromise = mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 30000,
    }).then(() => {
      console.log('✅ MongoDB connected');
    }).catch(err => {
      console.error('❌ MongoDB connection failed:', err.message);
      connectionPromise = null; // reset so next request retries
      throw err;
    });
  }
  return connectionPromise;
}

// ─── DB middleware for API routes only ───────────────────────────────────────
const withDB = async (req, res, next) => {
  try {
    await getConnection();
    next();
  } catch (err) {
    return res.status(503).json({
      error: 'Database unavailable',
      detail: err.message,
      hint: 'MongoDB Atlas → Network Access → Add 0.0.0.0/0'
    });
  }
};

// ─── API routes (each wrapped with DB middleware) ─────────────────────────────
app.use('/api/courses',   withDB, courseRoutes);
app.use('/api/teachers',  withDB, teacherRoutes);
app.use('/api/rooms',     withDB, roomRoutes);
app.use('/api/timetable', withDB, timetableRoutes);

// ─── Local dev ────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'production' && require.main === module) {
  const PORT = process.env.PORT || 5000;
  getConnection().then(() => {
    app.listen(PORT, () => console.log(`🚀 Server http://localhost:${PORT}`));
  }).catch(err => { console.error(err); process.exit(1); });
}

module.exports = app;
