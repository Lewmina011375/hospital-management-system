import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, Search } from 'lucide-react';
import doctorService from '../../services/doctorService';
import { extractError } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Table from '../../components/common/Table';
import Loader from '../../components/common/Loader';

export default function DoctorList() {
  const { hasRole } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    doctorService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const fetchDoctors = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await doctorService.getAll({
        search,
        department_id: departmentId,
      });
      setDoctors(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [search, departmentId]);

  useEffect(() => {
    const timer = setTimeout(fetchDoctors, 250);
    return () => clearTimeout(timer);
  }, [fetchDoctors]);

  const columns = [
    { header: 'Code', key: 'doctor_code' },
    {
      header: 'Doctor',
      render: (r) => (
        <div>
          <strong>Dr. {r.first_name} {r.last_name}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.qualification || r.email}</div>
        </div>
      ),
    },
    { header: 'Specialization', key: 'specialization' },
    { header: 'Department', render: (r) => r.department_name || 'Unassigned' },
    { header: 'Fee', render: (r) => formatCurrency(r.consultation_fee) },
    { header: 'Experience', render: (r) => `${r.years_experience} yrs` },
    { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <Link to={`/doctors/${r.id}`} className="btn btn-secondary btn-sm">
          <Eye size={13} /> Details &amp; Schedule
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Doctors</h1>
          <p>Manage physicians, departments, consultation fees, and weekly schedules.</p>
        </div>
        {hasRole('Administrator') && (
          <Link to="/doctors/new" className="btn btn-primary">
            <Plus size={15} /> Add Doctor
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-input"
                placeholder="Search doctors or specialization..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 200 }}
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
        </div>
        {loading ? <Loader label="Loading doctors..." /> : <Table columns={columns} data={doctors} />}
      </div>
    </div>
  );
}
