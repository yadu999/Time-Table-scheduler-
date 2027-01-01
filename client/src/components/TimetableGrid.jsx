import React, { useEffect, useState } from 'react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIMES = ['09:00', '11:00', '14:00'];

export default function TimetableGrid({ timetable }) {
  const [tooltip, setTooltip] = useState(null);

  if (!timetable || !timetable.assignments || timetable.assignments.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📅</div>
        <h3>No schedule generated yet</h3>
        <p>Click "Generate Schedule" to run the CSP algorithm</p>
      </div>
    );
  }

  const getAssignment = (day, time) =>
    timetable.assignments.find(a => a.day === day && a.time === time);

  return (
    <div className="timetable-grid">
      <table className="tt-table">
        <thead>
          <tr>
            <th className="tt-header-cell" style={{ width: 90 }}>Time</th>
            {DAYS.map(d => (
              <th key={d} className="tt-header-cell">{d}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIMES.map(time => (
            <tr key={time}>
              <td className="tt-time-cell">{time}</td>
              {DAYS.map(day => {
                const a = getAssignment(day, time);
                return (
                  <td key={day} className="tt-cell">
                    {a && (
                      <div
                        className="tt-assignment"
                        style={{
                          background: `${a.color}22`,
                          border: `1.5px solid ${a.color}55`,
                          color: 'var(--text-primary)'
                        }}
                        title={`${a.courseName} | ${a.teacherName} | ${a.roomName}`}
                      >
                        <div className="tt-course-code" style={{ color: a.color }}>{a.courseCode}</div>
                        <div className="tt-course-name">{a.courseName}</div>
                        <div className="tt-meta">
                          <div>👩‍🏫 {a.teacherName}</div>
                          <div>🏛️ {a.roomName}</div>
                        </div>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
