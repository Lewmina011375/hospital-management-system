import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import appointmentService from '../../services/appointmentService';
import patientService from '../../services/patientService';
import doctorService from '../../services/doctorService';
import { extractError } from '../../services/api';
import { todayISO } from '../../utils/formatDate';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    patient_id: searchParams.get('patient_id') || '',
    doctor_id: searchParams.get('doctor_id') || '',
    appointment_date: todayISO(),
    appointment_time: '09:30',
    reason: '',
    notes: '',
  });

  useEffect(() => {
    Promise.all([patientService.getAll(), doctorService.getAll()])
      .then(([pList, dList]) => {
        setPatients(pList);
        setDoctors(dList);
      })
      .catch((err) => setError(extractError(err)));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await appointmentService.create(form);
      navigate('/appointments');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Book Appointment</h1>
          <p>Schedule a consultation slot with automatic doctor conflict checking.</p>
        </div>
        <Link to="/appointments" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Appointments
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <div className="form-grid">
            <Input
              label="Patient"
              name="patient_id"
              type="select"
              value={form.patient_id}
              onChange={handleChange}
              required
              options={[
                { value: '', label: 'Select patient' },
                ...patients.map((p) => ({
                  value: p.id,
                  label: `${p.first_name} ${p.last_name} (${p.patient_code})`,
                })),
              ]}
            />
            <Input
              label="Doctor"
              name="doctor_id"
              type="select"
              value={form.doctor_id}
              onChange={handleChange}
              required
              options={[
                { value: '', label: 'Select doctor' },
                ...doctors.map((d) => ({
                  value: d.id,
                  label: `Dr. ${d.first_name} ${d.last_name} — ${d.specialization}`,
                })),
              ]}
            />
            <Input
              label="Appointment Date"
              name="appointment_date"
              type="date"
              value={form.appointment_date}
              onChange={handleChange}
              required
            />
            <Input
              label="Appointment Time"
              name="appointment_time"
              type="time"
              value={form.appointment_time}
              onChange={handleChange}
              required
            />
            <Input label="Reason for Visit" name="reason" value={form.reason} onChange={handleChange} fullWidth />
            <Input label="Notes" name="notes" type="textarea" value={form.notes} onChange={handleChange} fullWidth />
          </div>

          <div className="form-actions">
            <Link to="/appointments" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Confirm Booking</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
