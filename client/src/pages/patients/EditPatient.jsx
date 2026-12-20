import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import patientService from '../../services/patientService';
import { extractError } from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import FormSection from '../../components/forms/FormSection';

export default function EditPatient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    patientService
      .getById(id)
      .then((patient) =>
        setForm({
          first_name: patient.first_name || '',
          last_name: patient.last_name || '',
          date_of_birth: patient.date_of_birth?.slice(0, 10) || '',
          gender: patient.gender || 'Male',
          blood_group: patient.blood_group || '',
          phone: patient.phone || '',
          email: patient.email || '',
          address: patient.address || '',
          city: patient.city || '',
          patient_type: patient.patient_type || 'Outpatient',
          emergency_contact_name: patient.emergency_contact_name || '',
          emergency_contact_phone: patient.emergency_contact_phone || '',
          allergies: patient.allergies || '',
          chronic_conditions: patient.chronic_conditions || '',
        })
      )
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await patientService.update(id, form);
      navigate(`/patients/${id}`);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading patient record..." />;
  if (!form) {
    return (
      <div className="alert alert-error">
        {error || 'Unable to load patient details.'}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Edit Patient</h1>
          <p>Update demographic, contact, or clinical baseline details.</p>
        </div>
        <Link to={`/patients/${id}`} className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Profile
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
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
            <Input label="Address" name="address" value={form.address} onChange={handleChange} fullWidth />
            <Input label="City" name="city" value={form.city} onChange={handleChange} />
            <Input label="Emergency Contact Name" name="emergency_contact_name" value={form.emergency_contact_name} onChange={handleChange} />
            <Input label="Emergency Contact Phone" name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={handleChange} />
          </FormSection>

          <FormSection title="Medical Baseline">
            <Input label="Allergies" name="allergies" type="textarea" value={form.allergies} onChange={handleChange} />
            <Input label="Chronic Conditions" name="chronic_conditions" type="textarea" value={form.chronic_conditions} onChange={handleChange} />
          </FormSection>

          <div className="form-actions">
            <Link to={`/patients/${id}`} className="btn btn-secondary">
              Cancel
            </Link>
            <Button type="submit" loading={saving}>
              Update Patient
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
