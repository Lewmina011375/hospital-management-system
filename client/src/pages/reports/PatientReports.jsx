import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { extractError, reportApi } from '../../services/api';
import { formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';

export default function PatientReports() {
  const [data, setData] = useState(null);
  const [appointments, setAppointments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      reportApi.patients(),
      reportApi.appointments().catch(() => null),
    ])
      .then(([pat, apt]) => {
        setData(pat);
        setAppointments(apt);
      })
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Generating patient reports..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Patient &amp; Appointment Reports</h1>
          <p>Demographics, admission types, blood group distribution, and appointment statistics.</p>
        </div>
        <Button variant="secondary" className="no-print" onClick={() => window.print()}>
          <Printer size={15} /> Print Report
        </Button>
      </div>

      <div className="tabs no-print">
        <Link to="/reports/patients" className="tab-btn active">Patient &amp; Appointments</Link>
        <Link to="/reports/revenue" className="tab-btn">Revenue Reports</Link>
        <Link to="/reports/pharmacy" className="tab-btn">Pharmacy &amp; Lab Reports</Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-3" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><h3>By Patient Type</h3></div>
          <Table
            data={data?.byType || []}
            rowKey="patient_type"
            columns={[
              { header: 'Type', key: 'patient_type' },
              { header: 'Count', key: 'count' },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header"><h3>By Gender</h3></div>
          <Table
            data={data?.byGender || []}
            rowKey="gender"
            columns={[
              { header: 'Gender', key: 'gender' },
              { header: 'Count', key: 'count' },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header"><h3>By Blood Group</h3></div>
          <Table
            data={data?.byBloodGroup || []}
            rowKey="blood_group"
            columns={[
              { header: 'Blood Group', key: 'blood_group' },
              { header: 'Count', key: 'count' },
            ]}
          />
        </div>
      </div>

      {appointments && (
        <div className="grid-2" style={{ marginBottom: 20 }}>
          <div className="card">
            <div className="card-header"><h3>Appointments by Status</h3></div>
            <Table
              data={appointments.byStatus || []}
              rowKey="status"
              columns={[{ header: 'Status', key: 'status' }, { header: 'Count', key: 'count' }]}
            />
          </div>
          <div className="card">
            <div className="card-header"><h3>Appointments by Department</h3></div>
            <Table
              data={appointments.byDepartment || []}
              rowKey="department_name"
              columns={[{ header: 'Department', key: 'department_name' }, { header: 'Count', key: 'count' }]}
            />
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header"><h3>Recently Registered Patients</h3></div>
        <Table
          data={data?.recent || []}
          columns={[
            { header: 'Code', key: 'patient_code' },
            { header: 'Name', render: (r) => `${r.first_name} ${r.last_name}` },
            { header: 'Gender', key: 'gender' },
            { header: 'Type', key: 'patient_type' },
            { header: 'Blood Group', render: (r) => r.blood_group || '—' },
            { header: 'Registered', render: (r) => formatDate(r.created_at) },
          ]}
        />
      </div>
    </div>
  );
}
