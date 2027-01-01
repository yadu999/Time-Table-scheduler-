import React, { useEffect, useState } from 'react';
import { getTimetable, generateTimetable } from '../services/api';
import TimetableGrid from '../components/TimetableGrid';

export default function Schedule() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const fetchTimetable = () =>
    getTimetable().then(setTimetable).catch(() => {}).finally(() => setLoading(false));

  useEffect(() => { fetchTimetable(); }, []);

  const handleGenerate = async () => {
    setGenerating(true); setError('');
    try {
      const tt = await generateTimetable();
      setTimetable(tt);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate schedule. Check that you have courses and rooms added.');
    } finally {
      setGenerating(false);
    }
  };

  const statusBadge = {
    success: { cls: 'badge-success', label: '✅ All Scheduled' },
    partial: { cls: 'badge-warning', label: '⚠️ Partial Schedule' },
    failed: { cls: 'badge-danger', label: '❌ Failed' },
  };

  return (
    <div>
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Schedule</h1>
          <p className="page-subtitle">CSP-generated timetable — conflict-free course assignments</p>
        </div>
        <button
          id="generate-schedule-btn"
          className="btn btn-success"
          onClick={handleGenerate}
          disabled={generating}
        >
          {generating ? '⚙️ Running CSP...' : '⚡ Regenerate Schedule'}
        </button>
      </div>

      {error && <div className="error-msg">{error}</div>}

      {timetable && (
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.12)' }}>📊</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: 'var(--purple-light)' }}>{timetable.totalCourses}</div>
              <div className="stat-label">Total Courses</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.12)' }}>✅</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: 'var(--emerald-light)' }}>{timetable.scheduledCourses}</div>
              <div className="stat-label">Scheduled</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(244,63,94,0.12)' }}>⏳</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: 'var(--rose)' }}>
                {timetable.totalCourses - timetable.scheduledCourses}
              </div>
              <div className="stat-label">Unscheduled</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.12)' }}>📅</div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: 'var(--amber)', fontSize: 14, paddingTop: 4 }}>
                <span className={`badge ${statusBadge[timetable.status]?.cls}`}>
                  {statusBadge[timetable.status]?.label}
                </span>
              </div>
              <div className="stat-label">
                {new Date(timetable.generatedAt).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {timetable?.unscheduledCourses?.length > 0 && (
        <div className="error-msg" style={{ marginBottom: 20 }}>
          ⚠️ <strong>Unscheduled courses:</strong> {timetable.unscheduledCourses.join(', ')} — 
          Try adding more rooms or adjusting teacher availability.
        </div>
      )}

      <div className="card">
        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <span>Loading schedule...</span>
          </div>
        ) : generating ? (
          <div className="loading-state">
            <div className="spinner" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>Running CSP Backtracking...</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Applying constraints and finding optimal assignments</div>
            </div>
          </div>
        ) : (
          <TimetableGrid timetable={timetable} />
        )}
      </div>

      {timetable && timetable.assignments.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: 'var(--text-secondary)' }}>
            📋 Assignment Details
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Code</th>
                <th>Teacher</th>
                <th>Room</th>
                <th>Day</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {timetable.assignments.map((a, i) => (
                <tr key={i}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="color-dot" style={{ background: a.color }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{a.courseName}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-purple">{a.courseCode}</span></td>
                  <td>{a.teacherName}</td>
                  <td>{a.roomName}</td>
                  <td>{a.day}</td>
                  <td><span className="badge badge-success">{a.time}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
