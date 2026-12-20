import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, FlaskConical, Plus, Search } from 'lucide-react';
import { extractError, laboratoryApi } from '../../services/api';
import patientService from '../../services/patientService';
import doctorService from '../../services/doctorService';
import { getBadgeClass, LAB_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function LabTests() {
  const { hasRole } = useAuth();
  const [tests, setTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestModal, setRequestModal] = useState(false);
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    test_name: '',
    category: 'Biochemistry',
    sample_type: 'Blood',
    normal_range: '',
    fee: '1800',
    priority: 'Routine',
  });

  const loadTests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await laboratoryApi.list({ status, search });
      setTests(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(loadTests, 200);
    return () => clearTimeout(t);
  }, [loadTests]);

  useEffect(() => {
    patientService.getAll().then(setPatients).catch(() => {});
    doctorService.getAll().then(setDoctors).catch(() => {});
  }, []);

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      await laboratoryApi.create(form);
      setRequestModal(false);
      await loadTests();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handleCollect = async (id) => {
    try {
      await laboratoryApi.collectSample(id, {});
      await loadTests();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const columns = [
    { header: 'Lab Code', key: 'lab_code' },
    { header: 'Patient', key: 'patient_name' },
    {
      header: 'Test',
      render: (r) => (
        <div>
          <strong>{r.test_name}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.category} • {r.sample_type}</div>
        </div>
      ),
    },
    { header: 'Doctor', render: (r) => `Dr. ${r.doctor_name}` },
    { header: 'Priority', render: (r) => <span className={`badge ${r.priority === 'STAT' ? 'badge-danger' : r.priority === 'Urgent' ? 'badge-warning' : 'badge-neutral'}`}>{r.priority}</span> },
    { header: 'Fee', render: (r) => formatCurrency(r.fee) },
    { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.report_status)}`}>{r.report_status}</span> },
    { header: 'Requested', render: (r) => formatDate(r.created_at) },
    {
      header: 'Actions',
      render: (r) => (
        <div className="row-gap">
          {r.report_status === 'Requested' && hasRole('Administrator', 'Laboratory Staff', 'Nurse') && (
            <Button variant="secondary" size="sm" onClick={() => handleCollect(r.id)}>
              <FlaskConical size={13} /> Collect
            </Button>
          )}
          <Link to="/laboratory/results" className="btn btn-ghost btn-sm">
            <ClipboardCheck size={13} /> Results
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Laboratory Tests</h1>
          <p>Track diagnostic test requests, sample collection, and priority queues.</p>
        </div>
        <div className="header-actions">
          <Link to="/laboratory/results" className="btn btn-secondary">
            <ClipboardCheck size={15} /> Enter / View Results
          </Link>
          {hasRole('Administrator', 'Doctor', 'Nurse', 'Laboratory Staff') && (
            <Button onClick={() => setRequestModal(true)}>
              <Plus size={15} /> New Test Request
            </Button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-input"
                placeholder="Search test name, lab code, or patient..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-select"
              style={{ width: 185 }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {LAB_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        {loading ? <Loader label="Loading lab requests..." /> : <Table columns={columns} data={tests} />}
      </div>

      <Modal isOpen={requestModal} title="Request Laboratory Test" onClose={() => setRequestModal(false)}>
        <form onSubmit={handleRequest} className="stack-md">
          <Input
            label="Patient"
            type="select"
            value={form.patient_id}
            onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
            required
            options={[{ value: '', label: 'Select patient' }, ...patients.map((p) => ({ value: p.id, label: `${p.first_name} ${p.last_name}` }))]}
          />
          <Input
            label="Requesting Doctor"
            type="select"
            value={form.doctor_id}
            onChange={(e) => setForm((p) => ({ ...p, doctor_id: e.target.value }))}
            required
            options={[{ value: '', label: 'Select doctor' }, ...doctors.map((d) => ({ value: d.id, label: `Dr. ${d.first_name} ${d.last_name}` }))]}
          />
          <div className="form-grid">
            <Input label="Test Name" value={form.test_name} onChange={(e) => setForm((p) => ({ ...p, test_name: e.target.value }))} required />
            <Input label="Category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} />
            <Input label="Sample Type" value={form.sample_type} onChange={(e) => setForm((p) => ({ ...p, sample_type: e.target.value }))} />
            <Input
              label="Priority"
              type="select"
              value={form.priority}
              onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              options={['Routine', 'Urgent', 'STAT'].map((p) => ({ value: p, label: p }))}
            />
            <Input label="Normal Range" value={form.normal_range} onChange={(e) => setForm((p) => ({ ...p, normal_range: e.target.value }))} />
            <Input label="Fee (Rs.)" type="number" step="0.01" value={form.fee} onChange={(e) => setForm((p) => ({ ...p, fee: e.target.value }))} />
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setRequestModal(false)}>Cancel</Button>
            <Button type="submit">Submit Request</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
