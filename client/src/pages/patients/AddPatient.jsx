import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import patientService from '../../services/patientService';
import { extractError } from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import FormSection from '../../components/forms/FormSection';

export default function AddPatient() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    date_of_birth: '',
    gender: 'Male',
    blood_group: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    patient_type: 'Outpatient',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    allergies: '',
    chronic_conditions: '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await patientService.create(form);
      navigate(`/patients/${created.id}`);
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
          <h1>Register New Patient</h1>
          <p>Capture demographic, contact, emergency, and clinical baseline information.</p>
        </div>
        <Link to="/patients" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Patients
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <FormSection title="Personal Information">
            <Input label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
            <Input label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
            <Input label="Date of Birth" name="date_of_birth" type="date" value={form.date_of_birth} onChange={handleChange} required />
            <Input
              label="Gender"
              name="gender"
              type="select"
              value={form.gender}
              onChange={handleChange}
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' },
              ]}
              required
            />
            <Input
              label="Blood Group"
              name="blood_group"
              type="select"
              value={form.blood_group}
              onChange={handleChange}
              options={[{ value: '', label: 'Select blood group' }, ...BLOOD_GROUPS.map((bg) => ({ value: bg, label: bg }))]}
            />
            <Input
              label="Patient Type"
              name="patient_type"
              type="select"
              value={form.patient_type}
              onChange={handleChange}
              options={[
                { value: 'Outpatient', label: 'Outpatient' },
                { value: 'Inpatient', label: 'Inpatient' },
              ]}
            />
          </FormSection>

          <FormSection title="Contact &amp; Emergency Details">
            <Input label="Phone Number" name="phone" value={form.phone} onChange={handleChange} required />
            <Input label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} />
            <Input label="Street Address" name="address" value={form.address} onChange={handleChange} fullWidth />
            <Input label="City" name="city" value={form.city} onChange={handleChange} />
            <Input label="Emergency Contact Name" name="emergency_contact_name" value={form.emergency_contact_name} onChange={handleChange} />
            <Input label="Emergency Contact Phone" name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={handleChange} />
          </FormSection>

          <FormSection title="Medical Baseline">
            <Input label="Known Allergies" name="allergies" type="textarea" value={form.allergies} onChange={handleChange} />
            <Input label="Chronic Conditions" name="chronic_conditions" type="textarea" value={form.chronic_conditions} onChange={handleChange} />
          </FormSection>

          <div className="form-actions">
            <Link to="/patients" className="btn btn-secondary">
              Cancel
            </Link>
            <Button type="submit" loading={saving}>
              Save Patient
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
