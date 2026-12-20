import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Plus, Search } from 'lucide-react';
import { extractError, staffApi } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatDate } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';

export default function StaffList() {
  const { hasRole } = useAuth();
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStaff = useCallback(async () => {
    setLoading(true);
    try {
      const data = await staffApi.list({ search });
      setStaff(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadStaff, 200);
    return () => clearTimeout(t);
  }, [loadStaff]);

  const columns = [
    { header: 'Employee ID', key: 'employee_code' },
    {
      header: 'Employee',
      render: (r) => (
        <div>
          <strong>{r.first_name} {r.last_name}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.email}</div>
        </div>
      ),
    },
    { header: 'Role Title', key: 'role_title' },
    { header: 'Department', render: (r) => r.department_name || 'Unassigned' },
    { header: 'Shift', key: 'shift' },
    { header: 'Hired', render: (r) => formatDate(r.hire_date) },
    { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Staff Management</h1>
          <p>Manage hospital employees, department assignments, shifts, and attendance.</p>
        </div>
        <div className="header-actions">
          <Link to="/staff/attendance" className="btn btn-secondary">
            <CalendarCheck size={15} /> Attendance &amp; Leave
          </Link>
          {hasRole('Administrator') && (
            <Link to="/staff/new" className="btn btn-primary">
              <Plus size={15} /> Add Employee
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={16} />
            <input
              className="form-input"
              placeholder="Search employee name, code, or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {loading ? <Loader label="Loading staff directory..." /> : <Table columns={columns} data={staff} />}
      </div>
    </div>
  );
}
