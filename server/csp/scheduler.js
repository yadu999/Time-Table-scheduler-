/**
 * CSP Backtracking Scheduler
 *
 * Variables: each Course → needs one (timeslot, room) assignment
 * Domain: all (timeslot, room) combinations
 * Constraints:
 *   1. Teacher not double-booked at same timeslot
 *   2. Room not double-booked at same timeslot
 *   3. Room capacity ≥ course enrolledStudents
 *   4. Timeslot must be in the teacher's availableSlots
 */

const PALETTE = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b',
  '#ef4444', '#ec4899', '#14b8a6', '#f97316', '#3b82f6'
];

/**
 * MRV Heuristic: pick the course with the fewest valid domain values
 */
function selectUnassignedVariable(courses, assignment, domains) {
  const unassigned = courses.filter(c => !assignment[c._id.toString()]);
  if (!unassigned.length) return null;

  return unassigned.reduce((best, course) => {
    const bestDomain = domains[best._id.toString()] || [];
    const currDomain = domains[course._id.toString()] || [];
    return currDomain.length < bestDomain.length ? course : best;
  });
}

/**
 * Check if a (course, timeslot, room) assignment is consistent with existing assignments
 */
function isConsistent(course, timeslot, room, assignment, courses) {
  const teacherId = course.teacherId.toString();

  for (const [assignedCourseId, val] of Object.entries(assignment)) {
    if (val.timeslot === timeslot) {
      // Room conflict
      if (val.roomId === room._id.toString()) return false;

      // Teacher conflict
      const assignedCourse = courses.find(c => c._id.toString() === assignedCourseId);
      if (assignedCourse && assignedCourse.teacherId.toString() === teacherId) return false;
    }
  }

  // Room capacity check
  if (room.capacity < course.enrolledStudents) return false;

  // Teacher availability check
  if (course.teacher && course.teacher.availableSlots) {
    if (!course.teacher.availableSlots.includes(timeslot)) return false;
  }

  return true;
}

/**
 * Backtracking search
 */
function backtrack(courses, assignment, domains, rooms) {
  if (Object.keys(assignment).length === courses.length) return assignment;

  const course = selectUnassignedVariable(courses, assignment, domains);
  if (!course) return assignment;

  const courseId = course._id.toString();
  const domain = domains[courseId] || [];

  for (const { timeslot, room } of domain) {
    if (isConsistent(course, timeslot, room, assignment, courses)) {
      assignment[courseId] = {
        timeslot,
        roomId: room._id.toString(),
        roomName: room.name,
        roomCapacity: room.capacity
      };

      const result = backtrack(courses, assignment, domains, rooms);
      if (result !== null) return result;

      delete assignment[courseId];
    }
  }

  return null; // no valid assignment found for this course
}

/**
 * Main scheduler function
 * @param {Array} courses - populated Course docs (with .teacher populated)
 * @param {Array} teachers - Teacher docs
 * @param {Array} rooms - Room docs
 * @returns {Array} assignments
 */
function runCSP(courses, teachers, rooms) {
  // Build domain: for each course, list all valid (timeslot, room) pairs
  const allTimeslots = [
    'Monday-09:00', 'Monday-11:00', 'Monday-14:00',
    'Tuesday-09:00', 'Tuesday-11:00', 'Tuesday-14:00',
    'Wednesday-09:00', 'Wednesday-11:00', 'Wednesday-14:00',
    'Thursday-09:00', 'Thursday-11:00', 'Thursday-14:00',
    'Friday-09:00', 'Friday-11:00'
  ];

  const domains = {};
  for (const course of courses) {
    const teacher = teachers.find(t => t._id.toString() === course.teacherId.toString());
    course.teacher = teacher;

    const teacherSlots = teacher ? teacher.availableSlots : allTimeslots;

    domains[course._id.toString()] = [];
    for (const timeslot of allTimeslots) {
      if (!teacherSlots.includes(timeslot)) continue;
      for (const room of rooms) {
        if (room.capacity >= course.enrolledStudents) {
          domains[course._id.toString()].push({ timeslot, room });
        }
      }
    }
  }

  // Run backtracking
  const assignment = backtrack(courses, {}, domains, rooms);

  if (!assignment) return { assignments: [], unscheduled: courses.map(c => c.name) };

  // Build result list
  const assignments = [];
  const unscheduled = [];

  for (const course of courses) {
    const courseId = course._id.toString();
    const val = assignment[courseId];

    if (val) {
      const [day, time] = val.timeslot.split('-');
      assignments.push({
        courseId: course._id,
        courseName: course.name,
        courseCode: course.code,
        teacherId: course.teacherId,
        teacherName: course.teacher ? course.teacher.name : 'Unknown',
        roomId: val.roomId,
        roomName: val.roomName,
        timeslot: val.timeslot,
        day,
        time,
        color: PALETTE[assignments.length % PALETTE.length]
      });
    } else {
      unscheduled.push(course.name);
    }
  }

  return { assignments, unscheduled };
}

module.exports = { runCSP };
