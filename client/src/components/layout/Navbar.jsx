import { LogOut, Menu } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Button from '../common/Button';

const TITLE_MAP = [
  { prefix: '/dashboard', title: 'Dashboard Overview' },
  { prefix: '/patients', title: 'Patient Management' },
  { prefix: '/doctors', title: 'Doctor Management' },
  { prefix: '/appointments', title: 'Appointment Scheduling' },
  { prefix: '/medical-records', title: 'Electronic Medical Records' },
  { prefix: '/laboratory', title: 'Laboratory Management' },
  { prefix: '/pharmacy', title: 'Pharmacy Management' },
  { prefix: '/billing', title: 'Billing & Payments' },
  { prefix: '/staff', title: 'Staff Management' },
  { prefix: '/reports', title: 'Reports & Analytics' },
];

export default function Navbar({ onToggleMenu }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const matched = TITLE_MAP.find((item) => location.pathname.startsWith(item.prefix));
  const initials = (user?.full_name || 'U')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onToggleMenu}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <div key={matched?.prefix || 'default'} className="navbar-title">
          {matched?.title || 'Hospital Management System'}
        </div>
      </div>

      <div className="navbar-right">
        <div className="user-pill">
          <div className="user-avatar">{initials}</div>
          <div className="user-meta">
            <strong>{user?.full_name || user?.username}</strong>
            <span>{user?.role}</span>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={handleLogout}>
          <LogOut size={14} />
          Logout
        </Button>
      </div>
    </header>
  );
}
