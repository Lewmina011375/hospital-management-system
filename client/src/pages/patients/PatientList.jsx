import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Eye, Plus, Search } from 'lucide-react';
import patientService from '../../services/patientService';
import { extractError } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { calculateAge } from '../../utils/formatDate';
import Table from '../../components/common/Table';
import Loader from '../../components/common/Loader';

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [patientType, setPatientType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await patientService.getAll({
        search,
        patient_type: patientType,
      });
      setPatients(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [search, patientType]);

  useEffect(() => {
    const timer = setTimeout(fetchPatients, 250);
    return () => clearTimeout(timer);
  }, [fetchPatients]);

  const columns = [
    { header: 'Patient ID', key: 'patient_code' },
    {
      header: 'Name',
      render: (row) => (
        <div>
          <strong>
            {row.first_name} {row.last_name}
          </strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{row.email || row.phone}</div>
        </div>
      ),
    },
    {
      header: 'Age / Gender',
      render: (row) => `${calculateAge(row.date_of_birth)} yrs • ${row.gender}`,
    },
    { header: 'Blood Group', render: (row) => row.blood_group || '—' },
    { header: 'Phone', key: 'phone' },
    {
      header: 'Type',
      render: (row) => (
        <span className={`badge ${getBadgeClass(row.patient_type)}`}>{row.patient_type}</span>
      ),
    },
    {
      header: 'Actions',
      render: (row) => (
        <div className="row-gap">
          <Link to={`/patients/${row.id}`} className="btn btn-secondary btn-sm">
            <Eye size={13} /> View
          </Link>
          <Link to={`/patients/${row.id}/edit`} className="btn btn-ghost btn-sm">
            <Edit size={13} /> Edit
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patients</h1>
          <p>Search, register, update, and inspect patient medical histories.</p>
        </div>
        <Link to="/patients/new" className="btn btn-primary">
          <Plus size={15} /> Add Patient
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-input"
                placeholder="Search by name, code, phone, or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 170 }}
              value={patientType}
              onChange={(e) => setPatientType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="Outpatient">Outpatient</option>
              <option value="Inpatient">Inpatient</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Loader label="Loading patients..." />
        ) : (
          <Table
            columns={columns}
            data={patients}
            emptyMessage="No patients match your search."
          />
        )}
      </div>
    </div>
  );
}
