import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { extractError, medicalRecordApi } from '../../services/api';
import { formatDate } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';

export default function MedicalRecords() {
  const { hasRole } = useAuth();
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const data = await medicalRecordApi.list({ search });
      setRecords(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadRecords, 250);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  const columns = [
    { header: 'Record Code', key: 'record_code' },
    { header: 'Visit Date', render: (r) => formatDate(r.visit_date) },
    {
      header: 'Patient',
      render: (r) => (
        <Link to={`/patients/${r.patient_id}`} style={{ fontWeight: 600 }}>
          {r.patient_name}
        </Link>
      ),
    },
    { header: 'Doctor', render: (r) => `Dr. ${r.doctor_name}` },
    { header: 'Diagnosis', key: 'diagnosis' },
    {
      header: 'Vitals',
      render: (r) =>
        [r.vitals_bp && `BP ${r.vitals_bp}`, r.vitals_temp && `${r.vitals_temp}`, r.vitals_pulse && `${r.vitals_pulse}`]
          .filter(Boolean)
          .join(' • ') || '—',
    },
    {
      header: 'Prescriptions',
      render: (r) =>
        r.prescriptions?.length
          ? `${r.prescriptions.length} item(s)`
          : 'None',
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Electronic Medical Records</h1>
          <p>Clinical diagnoses, vitals, treatment histories, and prescriptions.</p>
        </div>
        {hasRole('Administrator', 'Doctor', 'Nurse') && (
          <Link to="/medical-records/new" className="btn btn-primary">
            <Plus size={15} /> Add Medical Record
          </Link>
        )}
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="search-box">
            <Search size={16} />
            <input
              className="form-input"
              placeholder="Search diagnosis, complaint, or patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {loading ? <Loader label="Loading medical records..." /> : <Table columns={columns} data={records} />}
      </div>
    </div>
  );
}
