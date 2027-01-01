import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'Dashboard', icon: '⚡', exact: true },
  { to: '/teachers', label: 'Teachers', icon: '👩‍🏫' },
  { to: '/rooms', label: 'Rooms', icon: '🏛️' },
  { to: '/courses', label: 'Courses', icon: '📚' },
  { to: '/schedule', label: 'Schedule', icon: '🗓️' },
];

export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">🎓</div>
        <div>
          <div className="logo-text">Smart Scheduler</div>
          <div className="logo-sub">CSP Algorithm</div>
        </div>
      </div>

      <div className="nav-section-label">Navigation</div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, marginTop: 'auto' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', padding: '0 12px', lineHeight: 1.5 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Algorithm</div>
          <div>CSP Backtracking</div>
          <div>MRV Heuristic</div>
          <div>3-Constraint Engine</div>
        </div>
      </div>
    </aside>
  );
}
