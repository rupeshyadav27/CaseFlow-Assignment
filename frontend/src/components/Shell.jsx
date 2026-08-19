import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, LogOut, Plus, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Shell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">C</span><span>Caseflow</span></div>
        <p className="eyebrow">Operations desk</p>
        <nav className="nav-list">
          <NavLink to="/" end><LayoutDashboard size={18} /> Overview</NavLink>
          <NavLink to="/cases"><ClipboardList size={18} /> Cases</NavLink>
          {user?.role === 'manager' && <button className="new-case" onClick={() => navigate('/cases/new')}><Plus size={18} /> New case</button>}
        </nav>
        <div className="sidebar-footer"><div className="user-chip"><UserCircle size={18} /><span><strong>{user?.name}</strong><small>{user?.role}</small></span></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={18} /></button></div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
