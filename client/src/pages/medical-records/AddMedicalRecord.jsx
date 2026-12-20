import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { extractError, medicalRecordApi } from '../../services/api';
import patientService from '../../services/patientService';
import doctorService from '../../services/doctorService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import FormSection from '../../components/forms/FormSection';

const EMPTY_RX = { medicine_name: '', dosage: '', frequency: 'Once daily', duration: '7 days', quantity: 7, instructions: '' };

export default function AddMedicalRecord() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [prescriptions, setPrescriptions] = useState([{ ...EMPTY_RX }]);
  const [form, setForm] = useState({
    patient_id: searchParams.get('patient_id') || '',
    doctor_id: '',
    chief_complaint: '',
    diagnosis: '',
    treatment_plan: '',
    vitals_bp: '',
    vitals_temp: '',
    vitals_pulse: '',
    vitals_weight: '',
    report_summary: '',
    follow_up_date: '',
  });

  useEffect(() => {
    Promise.all([patientService.getAll(), doctorService.getAll()])
      .then(([p, d]) => {
        setPatients(p);
        setDoctors(d);
      })
      .catch((err) => setError(extractError(err)));
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleRxChange = (idx, field, value) => {
    setPrescriptions((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const validRx = prescriptions.filter((rx) => rx.medicine_name.trim());
      await medicalRecordApi.create({ ...form, prescriptions: validRx });
      navigate('/medical-records');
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
          <h1>Add Medical Record</h1>
          <p>Document patient diagnosis, vitals, treatment plan, and prescriptions.</p>
        </div>
        <Link to="/medical-records" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Records
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <FormSection title="Consultation Details">
            <Input
              label="Patient"
              name="patient_id"
              type="select"
              value={form.patient_id}
              onChange={handleChange}
              required
              options={[
                { value: '', label: 'Select patient' },
                ...patients.map((p) => ({ value: p.id, label: `${p.first_name} ${p.last_name} (${p.patient_code})` })),
              ]}
            />
            <Input
              label="Attending Doctor"
              name="doctor_id"
              type="select"
              value={form.doctor_id}
              onChange={handleChange}
              required
              options={[
                { value: '', label: 'Select doctor' },
                ...doctors.map((d) => ({ value: d.id, label: `Dr. ${d.first_name} ${d.last_name}` })),
              ]}
            />
            <Input label="Chief Complaint" name="chief_complaint" value={form.chief_complaint} onChange={handleChange} required fullWidth />
            <Input label="Diagnosis" name="diagnosis" type="textarea" value={form.diagnosis} onChange={handleChange} required fullWidth />
            <Input label="Treatment Plan" name="treatment_plan" type="textarea" value={form.treatment_plan} onChange={handleChange} fullWidth />
          </FormSection>

          <FormSection title="Patient Vitals">
            <Input label="Blood Pressure" name="vitals_bp" placeholder="e.g. 120/80" value={form.vitals_bp} onChange={handleChange} />
            <Input label="Temperature" name="vitals_temp" placeholder="e.g. 36.8 C" value={form.vitals_temp} onChange={handleChange} />
            <Input label="Pulse Rate" name="vitals_pulse" placeholder="e.g. 74 bpm" value={form.vitals_pulse} onChange={handleChange} />
            <Input label="Weight" name="vitals_weight" placeholder="e.g. 70 kg" value={form.vitals_weight} onChange={handleChange} />
            <Input label="Follow-up Date" name="follow_up_date" type="date" value={form.follow_up_date} onChange={handleChange} />
            <Input label="Clinical Report Summary" name="report_summary" value={form.report_summary} onChange={handleChange} />
          </FormSection>

          <div style={{ marginTop: 18 }}>
            <div className="row-gap" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700 }}>Prescriptions</h4>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setPrescriptions((prev) => [...prev, { ...EMPTY_RX }])}
              >
                <Plus size={14} /> Add Medicine
              </Button>
            </div>
            <div className="stack-sm">
              {prescriptions.map((rx, idx) => (
                <div key={idx} className="form-grid-3" style={{ padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <Input label="Medicine Name" value={rx.medicine_name} onChange={(e) => handleRxChange(idx, 'medicine_name', e.target.value)} />
                  <Input label="Dosage" value={rx.dosage} onChange={(e) => handleRxChange(idx, 'dosage', e.target.value)} placeholder="e.g. 500 mg" />
                  <Input label="Frequency" value={rx.frequency} onChange={(e) => handleRxChange(idx, 'frequency', e.target.value)} />
                  <Input label="Duration" value={rx.duration} onChange={(e) => handleRxChange(idx, 'duration', e.target.value)} />
                  <Input label="Quantity" type="number" value={rx.quantity} onChange={(e) => handleRxChange(idx, 'quantity', e.target.value)} />
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    <Input label="Instructions" value={rx.instructions} onChange={(e) => handleRxChange(idx, 'instructions', e.target.value)} />
                    {prescriptions.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={() => setPrescriptions((prev) => prev.filter((_, i) => i !== idx))}>
                        <Trash2 size={15} color="#dc2626" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: 20 }}>
            <Link to="/medical-records" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Save Medical Record</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
