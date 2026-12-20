import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { extractError, staffApi } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatDate, todayISO } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function Attendance() {
  const { hasRole } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attForm, setAttForm] = useState({
    employee_id: '',
    attendance_date: todayISO(),
    check_in: '08:00',
    status: 'Present',
    notes: '',
  });
  const [leaveForm, setLeaveForm] = useState({
    employee_id: '',
    leave_type: 'Annual',
    start_date: todayISO(),
    end_date: todayISO(),
    reason: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [emp, att, lv] = await Promise.all([
        staffApi.list().catch(() => []),
        staffApi.attendance(),
        staffApi.leaves(),
      ]);
      setEmployees(emp);
      setAttendance(att);
      setLeaves(lv);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    try {
      await staffApi.markAttendance(attForm);
      await loadAll();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handleLeaveRequest = async (e) => {
    e.preventDefault();
    try {
      await staffApi.createLeave(leaveForm);
      setLeaveForm((p) => ({ ...p, reason: '' }));
      await loadAll();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handleLeaveAction = async (id, status) => {
    try {
      await staffApi.updateLeave(id, status);
      await loadAll();
    } catch (err) {
      setError(extractError(err));
    }
  };

  if (loading) return <Loader label="Loading attendance and leave records..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance &amp; Leave Records</h1>
          <p>Log daily staff attendance and manage employee leave approvals.</p>
        </div>
        <Link to="/staff" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Staff
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {hasRole('Administrator', 'Receptionist') && (
          <div className="card">
            <div className="card-header"><h3>Mark Attendance</h3></div>
            <form onSubmit={handleMarkAttendance} className="card-body stack-md">
              <Input
                label="Employee"
                type="select"
                value={attForm.employee_id}
                onChange={(e) => setAttForm((p) => ({ ...p, employee_id: e.target.value }))}
                required
                options={[{ value: '', label: 'Select employee' }, ...employees.map((e) => ({ value: e.id, label: `${e.first_name} ${e.last_name}` }))]}
              />
              <div className="form-grid-3">
                <Input label="Date" type="date" value={attForm.attendance_date} onChange={(e) => setAttForm((p) => ({ ...p, attendance_date: e.target.value }))} required />
                <Input label="Check In" type="time" value={attForm.check_in} onChange={(e) => setAttForm((p) => ({ ...p, check_in: e.target.value }))} />
                <Input
                  label="Status"
                  type="select"
                  value={attForm.status}
                  onChange={(e) => setAttForm((p) => ({ ...p, status: e.target.value }))}
                  options={['Present', 'Late', 'Absent', 'Half Day', 'On Leave'].map((s) => ({ value: s, label: s }))}
                />
              </div>
              <Button type="submit">Record Attendance</Button>
            </form>
          </div>
        )}

        <div className="card">
          <div className="card-header"><h3>Submit Leave Request</h3></div>
          <form onSubmit={handleLeaveRequest} className="card-body stack-md">
            <div className="form-grid">
              <Input
                label="Employee"
                type="select"
                value={leaveForm.employee_id}
                onChange={(e) => setLeaveForm((p) => ({ ...p, employee_id: e.target.value }))}
                required
                options={[{ value: '', label: 'Select employee' }, ...employees.map((e) => ({ value: e.id, label: `${e.first_name} ${e.last_name}` }))]}
              />
              <Input
                label="Leave Type"
                type="select"
                value={leaveForm.leave_type}
                onChange={(e) => setLeaveForm((p) => ({ ...p, leave_type: e.target.value }))}
                options={['Annual', 'Sick', 'Casual', 'Maternity', 'Emergency', 'Unpaid'].map((t) => ({ value: t, label: t }))}
              />
              <Input label="Start Date" type="date" value={leaveForm.start_date} onChange={(e) => setLeaveForm((p) => ({ ...p, start_date: e.target.value }))} required />
              <Input label="End Date" type="date" value={leaveForm.end_date} onChange={(e) => setLeaveForm((p) => ({ ...p, end_date: e.target.value }))} required />
            </div>
            <Input label="Reason" value={leaveForm.reason} onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))} required />
            <Button type="submit" variant="secondary">Submit Request</Button>
          </form>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header"><h3>Attendance Log</h3></div>
        <Table
          data={attendance}
          columns={[
            { header: 'Date', render: (r) => formatDate(r.attendance_date) },
            { header: 'Employee', key: 'employee_name' },
            { header: 'Role', key: 'role_title' },
            { header: 'Check In', render: (r) => r.check_in || '—' },
            { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
            { header: 'Notes', render: (r) => r.notes || '—' },
          ]}
        />
      </div>

      <div className="card">
        <div className="card-header"><h3>Leave Requests</h3></div>
        <Table
          data={leaves}
          columns={[
            { header: 'Employee', key: 'employee_name' },
            { header: 'Type', key: 'leave_type' },
            { header: 'Dates', render: (r) => `${formatDate(r.start_date)} – ${formatDate(r.end_date)}` },
            { header: 'Reason', key: 'reason' },
            { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.status)}`}>{r.status}</span> },
            {
              header: 'Actions',
              render: (r) =>
                r.status === 'Pending' && hasRole('Administrator') ? (
                  <div className="row-gap">
                    <Button size="sm" onClick={() => handleLeaveAction(r.id, 'Approved')}>
                      <Check size={13} /> Approve
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleLeaveAction(r.id, 'Rejected')}>
                      <X size={13} /> Reject
                    </Button>
                  </div>
                ) : (
                  '—'
                ),
            },
          ]}
        />
      </div>
    </div>
  );
}
