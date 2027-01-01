import React, { useEffect, useState } from 'react';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../services/api';

const ALL_SLOTS = [
  'Monday-09:00','Monday-11:00','Monday-14:00',
  'Tuesday-09:00','Tuesday-11:00','Tuesday-14:00',
  'Wednesday-09:00','Wednesday-11:00','Wednesday-14:00',
  'Thursday-09:00','Thursday-11:00','Thursday-14:00',
  'Friday-09:00','Friday-11:00'
];

const defaultForm = { name: '', email: '', department: '', availableSlots: [...ALL_SLOTS] };

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');

  const reload = () => getTeachers().then(setTeachers).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setForm(defaultForm); setEditId(null); setModal(true); setError(''); };
  const openEdit = (t) => {
    setForm({ name: t.name, email: t.email, department: t.department, availableSlots: t.availableSlots });
    setEditId(t._id); setModal(true); setError('');
  };

  const toggleSlot = (slot) => {
    setForm(f => ({
      ...f,
      availableSlots: f.availableSlots.includes(slot)
        ? f.availableSlots.filter(s => s !== slot)
        : [...f.availableSlots, slot]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (editId) await updateTeacher(editId, form);
      else await createTeacher(form);
      setModal(false); reload();
    } catch (e) { setError(e.response?.data?.error || 'Error saving teacher'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    await deleteTeacher(id); reload();
  };

  return (
    <div>
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Teachers</h1>
          <p className="page-subtitle">Manage faculty and their availability slots</p>
        </div>
        <button id="add-teacher-btn" className="btn btn-primary" onClick={openAdd}>+ Add Teacher</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state"><div className="spinner" /></div>
        ) : teachers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👩‍🏫</div>
            <h3>No teachers yet</h3>
            <p>Add your first teacher to get started</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Available Slots</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map(t => (
                <tr key={t._id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t.name}</td>
                  <td>{t.email}</td>
                  <td><span className="badge badge-purple">{t.department}</span></td>
                  <td>
                    <span className="badge badge-success">{t.availableSlots.length} slots</span>
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t._id)}>Delete</button>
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
              <div className="modal-title">{editId ? 'Edit Teacher' : 'Add Teacher'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-control" required value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Dr. John Smith" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="form-control" type="email" required value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@uni.edu" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <input className="form-control" value={form.department}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="Computer Science" />
              </div>
              <div className="form-group">
                <label className="form-label">Available Time Slots</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                  {ALL_SLOTS.map(slot => (
                    <button key={slot} type="button"
                      onClick={() => toggleSlot(slot)}
                      style={{
                        padding: '4px 10px', borderRadius: 6, fontSize: 11,
                        cursor: 'pointer', border: '1px solid',
                        background: form.availableSlots.includes(slot)
                          ? 'rgba(99,102,241,0.2)' : 'transparent',
                        borderColor: form.availableSlots.includes(slot)
                          ? 'var(--purple)' : 'var(--border)',
                        color: form.availableSlots.includes(slot)
                          ? 'var(--purple-light)' : 'var(--text-muted)',
                        transition: 'all 0.15s',
                      }}>{slot}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-between" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add Teacher'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
