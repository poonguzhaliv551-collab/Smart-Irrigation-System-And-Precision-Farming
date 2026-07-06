import React from 'react';
import { Sprout, LogOut, LayoutDashboard, Database, BarChart3, Settings } from 'lucide-react';

export default function Navbar({ user, activePage, setActivePage, onLogout }) {
  return (
    <nav className="navbar">
      <a href="#" className="nav-brand" onClick={() => setActivePage('dashboard')}>
        <Sprout size={28} />
        <span>SISPF</span>
      </a>

      {user && (
        <ul className="nav-links">
          <li>
            <button
              onClick={() => setActivePage('dashboard')}
              className={`nav-link ${activePage === 'dashboard' ? 'active' : ''}`}
              style={{ background: 'transparent', border: 'none', font: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </button>
          </li>
          <li>
            <button
              onClick={() => setActivePage('precision')}
              className={`nav-link ${activePage === 'precision' ? 'active' : ''}`}
              style={{ background: 'transparent', border: 'none', font: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Database size={18} />
              Precision Farming
            </button>
          </li>
          <li>
            <button
              onClick={() => setActivePage('reports')}
              className={`nav-link ${activePage === 'reports' ? 'active' : ''}`}
              style={{ background: 'transparent', border: 'none', font: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <BarChart3 size={18} />
              Reports
            </button>
          </li>
          {user.role === 'admin' && (
            <li>
              <button
                onClick={() => setActivePage('admin')}
                className={`nav-link ${activePage === 'admin' ? 'active' : ''}`}
                style={{ background: 'transparent', border: 'none', font: 'inherit', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <Settings size={18} />
                Admin Panel
              </button>
            </li>
          )}
        </ul>
      )}

      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div className="user-profile-badge">
            <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{user.name}</span>
            <span className={`role-tag ${user.role}`}>{user.role}</span>
          </div>
          <button 
            onClick={onLogout} 
            className="nav-link" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.5rem' }}
            title="Log Out"
          >
            <LogOut size={18} />
            <span style={{ fontSize: '0.95rem' }}>Logout</span>
          </button>
        </div>
      ) : (
        <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Please log in to continue
        </div>
      )}
    </nav>
  );
}
