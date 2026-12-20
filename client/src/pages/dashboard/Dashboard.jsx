import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarDays,
  CreditCard,
  FlaskConical,
  Pill,
  Plus,
  Users,
} from 'lucide-react';
import { extractError, reportApi } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    reportApi
      .dashboard()
      .then(setSummary)
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Loading dashboard metrics..." />;

  const appointmentColumns = [
    { header: 'Code', key: 'appointment_code' },
    { header: 'Patient', key: 'patient_name' },
    { header: 'Doctor', key: 'doctor_name' },
    {
      header: 'Schedule',
      render: (row) => `${formatDate(row.appointment_date)} • ${formatTime(row.appointment_time)}`,
    },
    {
      header: 'Status',
      render: (row) => <span className={`badge ${getBadgeClass(row.status)}`}>{row.status}</span>,
    },
  ];

  const pharmacyColumns = [
    { header: 'Medicine', key: 'name' },
    {
      header: 'Stock',
      render: (row) => (
        <strong style={{ color: row.stock_quantity <= row.reorder_level ? '#dc2626' : '#0f172a' }}>
          {row.stock_quantity} {row.unit}
        </strong>
      ),
    },
    { header: 'Reorder', key: 'reorder_level' },
    { header: 'Expiry', render: (row) => formatDate(row.expiry_date) },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome back, {user?.full_name || user?.username}</h1>
          <p>Real-time summary of hospital operations, diagnostics, billing, and alerts.</p>
        </div>
        <div className="header-actions">
          <Link to="/patients/new" className="btn btn-primary">
            <Plus size={15} /> Register Patient
          </Link>
          <Link to="/appointments/book" className="btn btn-secondary">
            <CalendarDays size={15} /> Book Appointment
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid-stats">
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Patients</div>
            <div className="stat-value">{summary?.patients?.total_patients ?? 0}</div>
            <div className="stat-sub">
              {summary?.patients?.inpatient_count ?? 0} Inpatient •{' '}
              {summary?.patients?.outpatient_count ?? 0} Outpatient
            </div>
          </div>
          <div className="stat-icon teal">
            <Users size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Today&apos;s Appointments</div>
            <div className="stat-value">{summary?.appointments?.total_today ?? 0}</div>
            <div className="stat-sub">
              {summary?.appointments?.checked_in_today ?? 0} Checked In •{' '}
              {summary?.appointments?.scheduled_today ?? 0} Scheduled
            </div>
          </div>
          <div className="stat-icon blue">
            <CalendarDays size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Revenue Summary</div>
            <div className="stat-value">
              {formatCurrency(summary?.revenue?.total_collected ?? 0)}
            </div>
            <div className="stat-sub">
              Pending: {formatCurrency(summary?.revenue?.total_pending ?? 0)}
            </div>
          </div>
          <div className="stat-icon green">
            <CreditCard size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Laboratory Requests</div>
            <div className="stat-value">{summary?.laboratory?.pending_requests ?? 0}</div>
            <div className="stat-sub">
              {summary?.laboratory?.completed_requests ?? 0} Completed total
            </div>
          </div>
          <div className="stat-icon amber">
            <FlaskConical size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Pharmacy Alerts</div>
            <div className="stat-value">
              {Number(summary?.pharmacy?.low_stock_count ?? 0) +
                Number(summary?.pharmacy?.expiring_soon_count ?? 0)}
            </div>
            <div className="stat-sub">
              {summary?.pharmacy?.low_stock_count ?? 0} Low Stock •{' '}
              {summary?.pharmacy?.expiring_soon_count ?? 0} Expiring Soon
            </div>
          </div>
          <div className="stat-icon red">
            <Pill size={20} />
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Recent Appointments</h3>
            <Link to="/appointments" className="btn btn-ghost btn-sm">
              View All
            </Link>
          </div>
          <Table
            columns={appointmentColumns}
            data={summary?.recentAppointments || []}
            emptyMessage="No appointments scheduled yet."
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Pharmacy Alerts (Low Stock &amp; Expiry)</h3>
            <Link to="/pharmacy/stock" className="btn btn-ghost btn-sm">
              Manage Stock
            </Link>
          </div>
          <Table
            columns={pharmacyColumns}
            data={summary?.pharmacyAlertItems || []}
            emptyMessage="All pharmacy stock levels and expiry dates are healthy."
          />
        </div>
      </div>
    </div>
  );
}
