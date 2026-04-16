import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Users,
  BarChart2,
  Settings,
  LogOut,
  Wrench,
} from 'lucide-react';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/tickets', label: 'Tickets', icon: Ticket },
  { to: '/admin/tickets/new', label: 'Nouveau ticket', icon: PlusCircle },
  { to: '/admin/customers', label: 'Clients', icon: Users },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/admin/login');
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-name">⚙ ZONETECHPRO</div>
        <div className="logo-sub">Gestion des réparations</div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Navigation</div>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon className="nav-icon" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ padding: '10px 12px', marginBottom: '8px' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF' }}>
            {user?.username}
          </div>
          <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>
            Administrateur
          </div>
        </div>
        <button className="nav-item" onClick={handleLogout} style={{ color: '#FF6B6B' }}>
          <LogOut className="nav-icon" />
          Se déconnecter
        </button>
      </div>
    </aside>
  );
}
