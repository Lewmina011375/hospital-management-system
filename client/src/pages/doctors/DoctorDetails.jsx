import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarPlus, Plus, Trash2 } from 'lucide-react';
import doctorService from '../../services/doctorService';
import { extractError } from '../../services/api';
import { DAYS_OF_WEEK, getBadgeClass } from '../../utils/constants';
import { formatCurrency, formatTime } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function DoctorDetails() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [scheduleModal, setScheduleModal] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    day_of_week: 'Monday',
    start_time: '09:00',
    end_time: '13:00',
    max_patients: 16,
    room_number: '',
  });

  const loadDoctor = useCallback(async () => {
    setLoading(true);
    try {
      const data = await doctorService.getById(id);
      setDoctor(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDoctor();
  }, [loadDoctor]);

  const handleAddSchedule = async (e) => {
    e.preventDefault();
    try {
      await doctorService.addSchedule(id, scheduleForm);
      setScheduleModal(false);
      await loadDoctor();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handleDeleteSchedule = async (scheduleId) => {
    try {
      await doctorService.deleteSchedule(id, scheduleId);
      await loadDoctor();
    } catch (err) {
      setError(extractError(err));
    }
  };

  if (loading) return <Loader label="Loading doctor profile..." />;
  if (!doctor) return <div className="alert alert-error">{error || 'Doctor not found.'}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="row-gap">
            <h1>Dr. {doctor.first_name} {doctor.last_name}</h1>
            <span className={`badge ${getBadgeClass(doctor.status)}`}>{doctor.status}</span>
          </div>
          <p>{doctor.specialization} • {doctor.department_name || 'Unassigned'} • {doctor.doctor_code}</p>
        </div>
        <div className="header-actions">
          <Link to="/doctors" className="btn btn-secondary"><ArrowLeft size={14} /> Back</Link>
          <Link to={`/appointments/book?doctor_id=${doctor.id}`} className="btn btn-primary">
            <CalendarPlus size={14} /> Book With Doctor
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="info-grid">
            <div className="info-item"><span>Qualification</span><strong>{doctor.qualification || '—'}</strong></div>
            <div className="info-item"><span>License No.</span><strong>{doctor.license_number}</strong></div>
            <div className="info-item"><span>Phone</span><strong>{doctor.phone}</strong></div>
            <div className="info-item"><span>Email</span><strong>{doctor.email}</strong></div>
            <div className="info-item"><span>Consultation Fee</span><strong>{formatCurrency(doctor.consultation_fee)}</strong></div>
            <div className="info-item"><span>Experience</span><strong>{doctor.years_experience} years</strong></div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Weekly Consultation Schedule</h3>
          {hasRole('Administrator', 'Doctor', 'Receptionist') && (
            <Button size="sm" onClick={() => setScheduleModal(true)}>
              <Plus size={14} /> Add Slot
            </Button>
          )}
        </div>
        <Table
          data={doctor.schedules || []}
          emptyMessage="No schedule slots configured yet."
          columns={[
            { header: 'Day', key: 'day_of_week' },
            { header: 'Time Window', render: (r) => `${formatTime(r.start_time)} – ${formatTime(r.end_time)}` },
            { header: 'Room', render: (r) => r.room_number || '—' },
            { header: 'Max Patients', key: 'max_patients' },
            {
              header: 'Actions',
              render: (r) =>
                hasRole('Administrator', 'Doctor') ? (
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteSchedule(r.id)}>
                    <Trash2 size={14} color="#dc2626" />
                  </Button>
                ) : (
                  '—'
                ),
            },
          ]}
        />
      </div>

      <Modal isOpen={scheduleModal} title="Add Schedule Slot" onClose={() => setScheduleModal(false)}>
        <form onSubmit={handleAddSchedule} className="stack-md">
          <Input
            label="Day of Week"
            type="select"
            value={scheduleForm.day_of_week}
            onChange={(e) => setScheduleForm((p) => ({ ...p, day_of_week: e.target.value }))}
            options={DAYS_OF_WEEK.map((d) => ({ value: d, label: d }))}
          />
          <div className="form-grid">
            <Input
              label="Start Time"
              type="time"
              value={scheduleForm.start_time}
              onChange={(e) => setScheduleForm((p) => ({ ...p, start_time: e.target.value }))}
              required
            />
            <Input
              label="End Time"
              type="time"
              value={scheduleForm.end_time}
              onChange={(e) => setScheduleForm((p) => ({ ...p, end_time: e.target.value }))}
              required
            />
          </div>
          <div className="form-grid">
            <Input
              label="Room Number"
              value={scheduleForm.room_number}
              onChange={(e) => setScheduleForm((p) => ({ ...p, room_number: e.target.value }))}
            />
            <Input
              label="Max Patients"
              type="number"
              value={scheduleForm.max_patients}
              onChange={(e) => setScheduleForm((p) => ({ ...p, max_patients: e.target.value }))}
            />
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setScheduleModal(false)}>Cancel</Button>
            <Button type="submit">Add Slot</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
