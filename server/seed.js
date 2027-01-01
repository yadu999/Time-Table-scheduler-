/**
 * Seed Script — Real Timetable Data (AY2025-26-EVEN)
 * Adds 6 teachers, 3 rooms, and 9 courses from the uploaded timetable.
 * Usage: node seed.js [BASE_URL]
 * Default BASE_URL: http://localhost:5000/api
 */

const http  = require('http');
const https = require('https');

const BASE_URL = process.argv[2] || 'http://localhost:5000/api';

async function post(path, body) {
  return new Promise((resolve, reject) => {
    const json = JSON.stringify(body);
    const url  = new URL(BASE_URL + path);
    const lib  = url.protocol === 'https:' ? https : http;
    const req  = lib.request({
      hostname: url.hostname, port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json) }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch { resolve(data); }
      });
    });
    req.on('error', reject);
    req.write(json);
    req.end();
  });
}

// ─── DATA ───────────────────────────────────────────────────────────────────

const TEACHERS = [
  { name: 'Dr. Vignesh P',          email: 'vignesh.p@college.edu',       department: 'Mathematics',
    availableSlots: ['Monday-09:00','Monday-11:00','Monday-14:00','Tuesday-09:00','Tuesday-11:00',
                     'Wednesday-09:00','Wednesday-11:00','Thursday-09:00','Thursday-11:00','Friday-09:00'] },
  { name: 'Dr. C. Muralidharan',    email: 'c.muralidharan@college.edu',   department: 'Computer Science',
    availableSlots: ['Monday-09:00','Monday-11:00','Monday-14:00','Tuesday-09:00','Tuesday-11:00','Tuesday-14:00',
                     'Wednesday-09:00','Wednesday-14:00','Thursday-09:00','Thursday-14:00','Friday-09:00','Friday-11:00'] },
  { name: 'Giridharan N',           email: 'giridharan.n@college.edu',     department: 'Computer Science',
    availableSlots: ['Monday-09:00','Monday-14:00','Tuesday-11:00','Wednesday-09:00','Wednesday-11:00',
                     'Thursday-09:00','Thursday-11:00','Friday-09:00','Friday-11:00'] },
  { name: 'Dr. Pavithra S',         email: 'pavithra.s@college.edu',       department: 'Computer Science',
    availableSlots: ['Monday-09:00','Monday-11:00','Monday-14:00','Tuesday-09:00','Tuesday-11:00','Tuesday-14:00',
                     'Wednesday-09:00','Wednesday-11:00','Wednesday-14:00','Thursday-09:00','Thursday-11:00',
                     'Thursday-14:00','Friday-09:00','Friday-11:00'] },
  { name: 'Dr. Mathan Kumar',       email: 'mathan.kumar@college.edu',     department: 'Computer Science',
    availableSlots: ['Monday-09:00','Monday-11:00','Tuesday-09:00','Tuesday-14:00','Wednesday-11:00',
                     'Wednesday-14:00','Thursday-09:00','Thursday-11:00','Friday-09:00'] },
  { name: 'Dr. M.K. Vidhyalakshmi', email: 'mk.vidhyalakshmi@college.edu', department: 'Computer Science',
    availableSlots: ['Monday-09:00','Monday-14:00','Tuesday-09:00','Tuesday-11:00','Wednesday-09:00',
                     'Wednesday-14:00','Thursday-11:00','Thursday-14:00','Friday-09:00','Friday-11:00'] },
];

const ROOMS = [
  { name: 'TP 204 S', capacity: 75, building: 'TP Block', type: 'lecture' },
  { name: 'TP 504',   capacity: 45, building: 'TP Block', type: 'lecture' },
  { name: 'TP014',    capacity: 35, building: 'TP Block', type: 'lab'     },
];

// Courses are built after teachers are created (need teacher IDs)
const COURSE_TEMPLATES = [
  { name: 'Probability and Queueing Theory',   code: '21MAB204T',  teacherKey: 0, credits: 4, enrolledStudents: 65, color: '#6366f1' },
  { name: 'Design and Analysis of Algorithms', code: '21CSC204J',  teacherKey: 1, credits: 4, enrolledStudents: 65, color: '#8b5cf6' },
  { name: 'Computer Graphics and Animation',   code: '21CSE255T',  teacherKey: 2, credits: 3, enrolledStudents: 40, color: '#06b6d4' },
  { name: 'Database Management Systems',       code: '21CSC205P',  teacherKey: 3, credits: 4, enrolledStudents: 65, color: '#10b981' },
  { name: 'Social Engineering',                code: '21PDH209T',  teacherKey: 3, credits: 2, enrolledStudents: 65, color: '#f59e0b' },
  { name: 'Artificial Intelligence',           code: '21CSC206T',  teacherKey: 4, credits: 3, enrolledStudents: 65, color: '#ef4444' },
  { name: 'Design Thinking and Methodology',   code: '21DCS201P',  teacherKey: 5, credits: 3, enrolledStudents: 65, color: '#ec4899' },
  { name: 'DAA Lab',                           code: '21CSC204JL', teacherKey: 1, credits: 4, enrolledStudents: 30, color: '#14b8a6' },
  { name: 'Analytical and Logical Thinking',   code: '21PDM301L',  teacherKey: 3, credits: 0, enrolledStudents: 65, color: '#f97316' },
];

// ─── SEED ───────────────────────────────────────────────────────────────────

async function seed() {
  console.log(`\n🌱 Seeding to: ${BASE_URL}\n`);

  // 1. Create teachers
  console.log('📚 Adding Teachers...');
  const teacherIds = [];
  for (const t of TEACHERS) {
    const res = await post('/teachers', t);
    if (res._id) {
      teacherIds.push(res._id);
      console.log(`   ✅ ${t.name} → ${res._id}`);
    } else {
      console.log(`   ⚠️  ${t.name}: ${res.error || JSON.stringify(res)}`);
      teacherIds.push(null);
    }
  }

  // 2. Create rooms
  console.log('\n🏛️  Adding Rooms...');
  for (const r of ROOMS) {
    const res = await post('/rooms', r);
    if (res._id) console.log(`   ✅ ${r.name} (cap ${r.capacity}) → ${res._id}`);
    else         console.log(`   ⚠️  ${r.name}: ${res.error || JSON.stringify(res)}`);
  }

  // 3. Create courses
  console.log('\n📖 Adding Courses...');
  for (const c of COURSE_TEMPLATES) {
    const teacherId = teacherIds[c.teacherKey];
    if (!teacherId) { console.log(`   ⚠️  ${c.name}: teacher not created`); continue; }
    const res = await post('/courses', { ...c, teacherId, duration: 1 });
    if (res._id) console.log(`   ✅ [${c.code}] ${c.name} → teacher ${teacherId}`);
    else         console.log(`   ⚠️  ${c.name}: ${res.error || JSON.stringify(res)}`);
  }

  console.log('\n✅ Seeding complete! Open http://localhost:5173 to view.\n');
}

seed().catch(console.error);
