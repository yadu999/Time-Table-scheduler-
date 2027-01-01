import React, { useEffect, useState } from 'react';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../services/api';

const defaultForm = { name: '', capacity: '', building: '', type: 'lecture' };

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [error, setError] = useState('');

  const reload = () => getRooms().then(setRooms).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { reload(); }, []);

  const openAdd = () => { setForm(defaultForm); setEditId(null); setModal(true); setError(''); };
  const openEdit = (r) => {
    setForm({ name: r.name, capacity: r.capacity, building: r.building, type: r.type });
    setEditId(r._id); setModal(true); setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setError('');
    try {
      if (editId) await updateRoom(editId, form);
      else await createRoom(form);
      setModal(false); reload();
    } catch (e) { setError(e.response?.data?.error || 'Error saving room'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    await deleteRoom(id); reload();
  };

  const typeColors = { lecture: 'badge-purple', lab: 'badge-warning', seminar: 'badge-success' };

  return (
    <div>
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Rooms</h1>
          <p className="page-subtitle">Manage classrooms, labs, and seminar halls</p>
        </div>
        <button id="add-room-btn" className="btn btn-primary" onClick={openAdd}>+ Add Room</button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-state"><div className="spinner" /></div>
        ) : rooms.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏛️</div>
            <h3>No rooms yet</h3>
            <p>Add a room to begin scheduling</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Room Name</th>
                <th>Building</th>
                <th>Capacity</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map(r => (
                <tr key={r._id}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{r.name}</td>
                  <td>{r.building}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        height: 6, width: 60, background: 'var(--border)', borderRadius: 999, overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${Math.min(100, (r.capacity / 150) * 100)}%`,
                          height: '100%',
                          background: 'var(--purple)',
                          borderRadius: 999,
                        }} />
                      </div>
                      <span>{r.capacity}</span>
                    </div>
                  </td>
                  <td><span className={`badge ${typeColors[r.type] || 'badge-purple'}`}>{r.type}</span></td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r._id)}>Delete</button>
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
              <div className="modal-title">{editId ? 'Edit Room' : 'Add Room'}</div>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Room Name *</label>
                  <input className="form-control" required value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Hall A" />
                </div>
                <div className="form-group">
                  <label className="form-label">Building</label>
                  <input className="form-control" value={form.building}
                    onChange={e => setForm(f => ({ ...f, building: e.target.value }))} placeholder="Block 1" />
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Capacity *</label>
                  <input className="form-control" type="number" required min="1" value={form.capacity}
                    onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} placeholder="60" />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-control" value={form.type}
                    onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                    <option value="lecture">Lecture Hall</option>
                    <option value="lab">Laboratory</option>
                    <option value="seminar">Seminar Room</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 justify-between" style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editId ? 'Update' : 'Add Room'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
