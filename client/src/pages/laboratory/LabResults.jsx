import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Edit3, Printer } from 'lucide-react';
import { extractError, laboratoryApi } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function LabResults() {
  const { hasRole } = useAuth();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    result_value: '',
    normal_range: '',
    result_notes: '',
    report_status: 'Completed',
  });

  const loadTests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await laboratoryApi.list();
      setTests(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTests();
  }, [loadTests]);

  const openEditor = (test) => {
    setSelected(test);
    setForm({
      result_value: test.result_value || '',
      normal_range: test.normal_range || '',
      result_notes: test.result_notes || '',
      report_status: test.report_status === 'Completed' ? 'Completed' : 'Completed',
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await laboratoryApi.saveResult(selected.id, form);
      setSelected(null);
      await loadTests();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const columns = [
    { header: 'Lab Code', key: 'lab_code' },
    { header: 'Patient', key: 'patient_name' },
    { header: 'Test', key: 'test_name' },
    { header: 'Result Value', render: (r) => r.result_value || <span style={{ color: '#64748b' }}>Awaiting entry</span> },
    { header: 'Normal Range', render: (r) => r.normal_range || '—' },
    { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.report_status)}`}>{r.report_status}</span> },
    { header: 'Completed', render: (r) => formatDateTime(r.completed_at) },
    {
      header: 'Actions',
      render: (r) =>
        hasRole('Administrator', 'Laboratory Staff', 'Doctor') ? (
          <Button variant="secondary" size="sm" onClick={() => openEditor(r)}>
            <Edit3 size={13} /> Enter Result
          </Button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Laboratory Results</h1>
          <p>Enter diagnostic findings, verify reference ranges, and print lab reports.</p>
        </div>
        <div className="header-actions no-print">
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer size={15} /> Print Report
          </Button>
          <Link to="/laboratory" className="btn btn-secondary">
            <ArrowLeft size={15} /> Back to Requests
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {loading ? <Loader label="Loading lab results..." /> : <Table columns={columns} data={tests} />}
      </div>

      <Modal
        isOpen={Boolean(selected)}
        title={selected ? `Enter Result — ${selected.test_name}` : ''}
        onClose={() => setSelected(null)}
      >
        <form onSubmit={handleSave} className="stack-md">
          <Input
            label="Result Value"
            type="textarea"
            value={form.result_value}
            onChange={(e) => setForm((p) => ({ ...p, result_value: e.target.value }))}
            required
          />
          <Input
            label="Normal Reference Range"
            value={form.normal_range}
            onChange={(e) => setForm((p) => ({ ...p, normal_range: e.target.value }))}
          />
          <Input
            label="Report Status"
            type="select"
            value={form.report_status}
            onChange={(e) => setForm((p) => ({ ...p, report_status: e.target.value }))}
            options={['In Progress', 'Completed'].map((s) => ({ value: s, label: s }))}
          />
          <Input
            label="Clinical Notes"
            type="textarea"
            value={form.result_notes}
            onChange={(e) => setForm((p) => ({ ...p, result_notes: e.target.value }))}
          />
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setSelected(null)}>Cancel</Button>
            <Button type="submit">Save Result</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
