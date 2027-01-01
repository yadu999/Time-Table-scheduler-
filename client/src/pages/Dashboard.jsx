import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCourses, getTeachers, getRooms, getTimetable, generateTimetable } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ courses: 0, teachers: 0, rooms: 0, scheduled: 0 });
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    Promise.all([getCourses(), getTeachers(), getRooms(), getTimetable()])
      .then(([c, t, r, tt]) => {
        setStats({
          courses: c.length,
          teachers: t.length,
          rooms: r.length,
          scheduled: tt ? tt.scheduledCourses : 0
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setMsg('');
    try {
      const tt = await generateTimetable();
      setMsg(`✅ Schedule generated! ${tt.scheduledCourses} of ${tt.totalCourses} courses scheduled.`);
      setStats(s => ({ ...s, scheduled: tt.scheduledCourses }));
      setTimeout(() => navigate('/schedule'), 1200);
    } catch (e) {
      setMsg(`❌ ${e.response?.data?.error || 'Failed to generate schedule.'}`);
    } finally {
      setGenerating(false);
    }
  };

  const statCards = [
    { label: 'Courses', value: stats.courses, icon: '📚', bg: 'rgba(99,102,241,0.12)', color: '#818cf8' },
    { label: 'Teachers', value: stats.teachers, icon: '👩‍🏫', bg: 'rgba(16,185,129,0.12)', color: '#34d399' },
    { label: 'Rooms', value: stats.rooms, icon: '🏛️', bg: 'rgba(6,182,212,0.12)', color: '#22d3ee' },
    { label: 'Scheduled', value: stats.scheduled, icon: '✅', bg: 'rgba(245,158,11,0.12)', color: '#fbbf24' },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Smart Course Scheduler powered by CSP Backtracking</p>
      </div>

      <div className="stats-grid">
        {statCards.map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg }}>
              <span style={{ fontSize: 22 }}>{s.icon}</span>
            </div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: s.color }}>
                {loading ? '—' : s.value}
              </div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* CSP Info Card */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--purple-light)' }}>
            🧩 How CSP Works
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { n: '1', t: 'Variables', d: 'Each course = one variable to assign' },
              { n: '2', t: 'Domains', d: '(timeslot, room) pairs for each course' },
              { n: '3', t: 'MRV Heuristic', d: 'Schedule most-constrained courses first' },
              { n: '4', t: 'Backtracking', d: 'Undo & retry on constraint violation' },
            ].map(step => (
              <div key={step.n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: 'rgba(99,102,241,0.15)',
                  color: 'var(--purple-light)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, flexShrink: 0
                }}>{step.n}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{step.t}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{step.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: 'var(--emerald-light)' }}>
            🔒 Constraints Enforced
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { icon: '🚫', t: 'Teacher Conflicts', d: 'One class per teacher per timeslot' },
              { icon: '🏛️', t: 'Room Conflicts', d: 'One class per room per timeslot' },
              { icon: '👥', t: 'Room Capacity', d: 'Enrolled students ≤ room capacity' },
              { icon: '📆', t: 'Availability', d: "Must be in teacher's available slots" },
            ].map(c => (
              <div key={c.t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{c.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{c.t}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {msg && (
        <div className={msg.startsWith('✅') ? 'success-msg' : 'error-msg'}>{msg}</div>
      )}

      <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Generate Smart Schedule</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
          Run the CSP backtracking algorithm to auto-assign all courses to conflict-free timeslots and rooms.
        </p>
        <button
          id="generate-btn"
          className="btn btn-success"
          style={{ fontSize: 15, padding: '14px 36px' }}
          onClick={handleGenerate}
          disabled={generating}
        >
          {generating ? '⚙️ Solving CSP...' : '🚀 Generate Schedule'}
        </button>
      </div>
    </div>
  );
}
