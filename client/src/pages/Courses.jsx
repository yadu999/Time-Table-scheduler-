import React, { useEffect, useState } from 'react';
import { getCourses, getTeachers, createCourse, updateCourse, deleteCourse } from '../services/api';

const COLORS = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#f97316','#3b82f6'];
const defaultForm = { name: '', code: '', teacherId: '', duration: 1, enrolledStudents: '', color: '#6366f1' };

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');

  const reload = () =>
    Promise.all([getCourses(), getTeachers()])
      .then(([c, t]) => { setCourses(c); setTeachers(t); })
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => { reload(); }, []);

  const openAdd = () => {
    setForm({ ...defaultForm, color: COLORS[courses.length % COLORS.length] });
    setEditId(null); setModal(true); setError('');
  };
  const openEdit = (c) => {
    setForm({ name: c.name, code: c.code, teacherId: c.teacherId?._id || c.teacherId, duration: c.duration, enrolledStudents: c.enrolledStudents, color: c.color || '#6366f1' });
    setEditId(c._id); setModal(true); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (editId) await updateCourse(editId, form);
      else await createCourse(form);
      setModal(false); reload();
    } catch (e) { setError(e.response?.data?.error || 'Error saving course'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    await deleteCourse(id); reload();
  };

  return (
    <div>
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Courses</h1>
          <p className="page-subtitle">Manage courses and assign faculty</p>
        </div>
        <button id="add-course-btn" className="btn btn-primary" onClick={openAdd}>+ Add Course</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state"><div className="spinner" /></div>
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No courses yet</h3>
            <p>Add a course to include it in the schedule</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Code</th>
                <th>Teacher</th>
                <th>Duration</th>
                <th>Enrolled</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(c => (
                <tr key={c._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="color-dot" style={{ background: c.color || '#6366f1' }} />
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{c.name}</span>
                    </div>
                  </td>
                  <td><span className="badge badge-purple">{c.code}</span></td>
                  <td>{c.teacherId?.name || '—'}</td>
                  <td>{c.duration}h</td>
                  <td>
                    <span className="badge badge-warning">{c.enrolledStudents} students</span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editId ? 'Edit Course' : 'Add Course'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Course Name *</label>
                  <input className="form-control" required value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Data Structures" />
                </div>
                <div className="form-group">
                  <label className="form-label">Code *</label>
                  <input className="form-control" required value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value }))} placeholder="CS201" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Teacher *</label>
                <select className="form-control" required value={form.teacherId}
                  onChange={e => setForm(f => ({ ...f, teacherId: e.target.value }))}>
                  <option value="">Select a teacher...</option>
                  {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Duration (hours)</label>
                  <input className="form-control" type="number" min="1" max="4" value={form.duration}
                    onChange={e => setForm(f => ({ ...f, duration: +e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Enrolled Students *</label>
                  <input className="form-control" type="number" required min="1" value={form.enrolledStudents}
                    onChange={e => setForm(f => ({ ...f, enrolledStudents: +e.target.value }))} placeholder="45" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Color Tag</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                  {COLORS.map(c => (
                    <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
                      style={{
                        width: 28, height: 28, borderRadius: 8, background: c, border: 'none', cursor: 'pointer',
                        outline: form.color === c ? `3px solid ${c}` : 'none',
                        outlineOffset: 2, transform: form.color === c ? 'scale(1.15)' : 'none', transition: 'all 0.15s'
                      }} />
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-between" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add Course'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
