import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import doctorService from '../../services/doctorService';
import { extractError } from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function AddDoctor() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    specialization: '',
    qualification: '',
    license_number: '',
    department_id: '',
    phone: '',
    email: '',
    consultation_fee: '3500',
    years_experience: '0',
    status: 'Active',
  });

  useEffect(() => {
    doctorService.getDepartments().then(setDepartments).catch(() => {});
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const created = await doctorService.create(form);
      navigate(`/doctors/${created.id}`);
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
          <h1>Add Doctor</h1>
          <p>Register a physician and assign them to a hospital department.</p>
        </div>
        <Link to="/doctors" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Doctors
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <div className="form-grid">
            <Input label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
            <Input label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
            <Input label="Specialization" name="specialization" value={form.specialization} onChange={handleChange} required />
            <Input label="Qualification" name="qualification" value={form.qualification} onChange={handleChange} placeholder="e.g. MD, MBBS" />
            <Input label="License Number" name="license_number" value={form.license_number} onChange={handleChange} required />
            <Input
              label="Department"
              name="department_id"
              type="select"
              value={form.department_id}
              onChange={handleChange}
              options={[
                { value: '', label: 'Select department' },
                ...departments.map((d) => ({ value: d.id, label: d.name })),
              ]}
            />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            <Input label="Consultation Fee (Rs.)" name="consultation_fee" type="number" step="0.01" value={form.consultation_fee} onChange={handleChange} />
            <Input label="Years of Experience" name="years_experience" type="number" value={form.years_experience} onChange={handleChange} />
          </div>

          <div className="form-actions">
            <Link to="/doctors" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Save Doctor</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
