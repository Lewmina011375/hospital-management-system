import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  CalendarDays,
  CreditCard,
  FileHeart,
  FlaskConical,
  LayoutDashboard,
  Pill,
  Stethoscope,
  Users,
  UserCog,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { APP_NAME } from '../../utils/constants';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Clinical',
    items: [
      { to: '/patients', label: 'Patients', icon: Users },
      { to: '/doctors', label: 'Doctors', icon: Stethoscope },
      { to: '/appointments', label: 'Appointments', icon: CalendarDays },
      {
        to: '/medical-records',
        label: 'Medical Records',
        icon: FileHeart,
        roles: ['Administrator', 'Doctor', 'Nurse', 'Pharmacist', 'Laboratory Staff'],
      },
      { to: '/laboratory', label: 'Laboratory', icon: FlaskConical },
      { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        to: '/billing',
        label: 'Billing & Payments',
        icon: CreditCard,
        roles: ['Administrator', 'Accountant', 'Receptionist'],
      },
      {
        to: '/staff',
        label: 'Staff Management',
        icon: UserCog,
        roles: ['Administrator', 'Accountant', 'Receptionist'],
      },
      {
        to: '/reports/patients',
        label: 'Reports & Analytics',
        icon: BarChart3,
      },
    ],
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, hasRole } = useAuth();

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="sidebar-brand-icon">
            <Activity size={20} />
          </div>
          <div>
            <h2>{APP_NAME}</h2>
            <span>Hospital Operations</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group, groupIdx) => {
            const visibleItems = group.items.filter(
              (item) => !item.roles || hasRole(...item.roles)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.label} className="sidebar-group">
                <div className="sidebar-section-label">{group.label}</div>
                {visibleItems.map((item, itemIdx) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onClose}
                      style={{ '--nav-index': groupIdx * 3 + itemIdx }}
                      className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'active' : ''}`
                      }
                    >
                      <span className="sidebar-link-icon">
                        <Icon size={18} />
                      </span>
                      <span className="sidebar-link-label">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          Signed in as <strong style={{ color: '#fff' }}>{user?.role}</strong>
        </div>
      </aside>
    </>
  );
}
