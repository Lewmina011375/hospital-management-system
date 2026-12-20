import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { extractError, staffApi } from '../../services/api';
import doctorService from '../../services/doctorService';
import { todayISO } from '../../utils/formatDate';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function AddStaff() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    role_title: '',
    department_id: '',
    phone: '',
    email: '',
    hire_date: todayISO(),
    salary: '',
    shift: 'Morning',
    address: '',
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
      await staffApi.create(form);
      navigate('/staff');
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
          <h1>Register Employee</h1>
          <p>Add a hospital staff member and assign department and shift details.</p>
        </div>
        <Link to="/staff" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Staff
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <div className="form-grid">
            <Input label="First Name" name="first_name" value={form.first_name} onChange={handleChange} required />
            <Input label="Last Name" name="last_name" value={form.last_name} onChange={handleChange} required />
            <Input label="Role Title" name="role_title" placeholder="e.g. Nurse, Lab Technician" value={form.role_title} onChange={handleChange} required />
            <Input
              label="Department"
              name="department_id"
              type="select"
              value={form.department_id}
              onChange={handleChange}
              options={[{ value: '', label: 'Select department' }, ...departments.map((d) => ({ value: d.id, label: d.name }))]}
            />
            <Input label="Phone" name="phone" value={form.phone} onChange={handleChange} required />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} required />
            <Input label="Hire Date" name="hire_date" type="date" value={form.hire_date} onChange={handleChange} required />
            <Input label="Monthly Salary (Rs.)" name="salary" type="number" step="0.01" value={form.salary} onChange={handleChange} />
            <Input
              label="Shift"
              name="shift"
              type="select"
              value={form.shift}
              onChange={handleChange}
              options={['Morning', 'Evening', 'Night', 'Rotating'].map((s) => ({ value: s, label: s }))}
            />
            <Input label="Address" name="address" value={form.address} onChange={handleChange} />
          </div>

          <div className="form-actions">
            <Link to="/staff" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Save Employee</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
