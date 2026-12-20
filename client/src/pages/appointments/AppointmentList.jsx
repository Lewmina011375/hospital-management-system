import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus, XCircle } from 'lucide-react';
import appointmentService from '../../services/appointmentService';
import { extractError } from '../../services/api';
import { APPOINTMENT_STATUSES, getBadgeClass } from '../../utils/constants';
import { formatDate, formatTime } from '../../utils/formatDate';
import Table from '../../components/common/Table';
import Loader from '../../components/common/Loader';
import Button from '../../components/common/Button';

export default function AppointmentList() {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await appointmentService.getAll({
        status: statusFilter,
        date: dateFilter,
      });
      setAppointments(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, dateFilter]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleStatusChange = async (id, status) => {
    try {
      await appointmentService.update(id, { status });
      await loadAppointments();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handleCancel = async (id) => {
    try {
      await appointmentService.cancel(id);
      await loadAppointments();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const columns = [
    { header: 'Code', key: 'appointment_code' },
    {
      header: 'Patient',
      render: (r) => (
        <Link to={`/patients/${r.patient_id}`} style={{ fontWeight: 600 }}>
          {r.patient_name}
        </Link>
      ),
    },
    {
      header: 'Doctor',
      render: (r) => (
        <div>
          <strong>Dr. {r.doctor_name}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.department_name || r.specialization}</div>
        </div>
      ),
    },
    {
      header: 'Date & Time',
      render: (r) => `${formatDate(r.appointment_date)} • ${formatTime(r.appointment_time)}`,
    },
    { header: 'Reason', render: (r) => r.reason || '—' },
    {
      header: 'Status',
      render: (r) => (
        <select
          className="form-select"
          style={{ width: 135, padding: '5px 8px', fontSize: 12 }}
          value={r.status}
          onChange={(e) => handleStatusChange(r.id, e.target.value)}
        >
          {APPOINTMENT_STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      ),
    },
    {
      header: 'Badge',
      render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span>,
    },
    {
      header: 'Actions',
      render: (r) =>
        r.status !== 'Cancelled' && r.status !== 'Completed' ? (
          <Button variant="ghost" size="sm" onClick={() => handleCancel(r.id)}>
            <XCircle size={14} color="#dc2626" /> Cancel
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
          <h1>Appointments</h1>
          <p>Book, track status, reschedule, or cancel patient consultations.</p>
        </div>
        <div className="header-actions">
          <Link to="/appointments/calendar" className="btn btn-secondary">
            <CalendarDays size={15} /> Calendar View
          </Link>
          <Link to="/appointments/book" className="btn btn-primary">
            <Plus size={15} /> Book Appointment
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="row-gap">
            <input
              type="date"
              className="form-input"
              style={{ width: 175 }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 175 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              {APPOINTMENT_STATUSES.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            {(dateFilter || statusFilter) && (
              <Button variant="ghost" size="sm" onClick={() => { setDateFilter(''); setStatusFilter(''); }}>
                Clear Filters
              </Button>
            )}
          </div>
        </div>
        {loading ? <Loader label="Loading appointments..." /> : <Table columns={columns} data={appointments} />}
      </div>
    </div>
  );
}
