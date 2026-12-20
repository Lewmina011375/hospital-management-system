import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { extractError, pharmacyApi } from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function AddMedicine() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '',
    generic_name: '',
    category: 'Antibiotic',
    manufacturer: '',
    batch_number: '',
    unit_price: '',
    stock_quantity: '',
    reorder_level: '20',
    unit: 'Tablet',
    expiry_date: '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await pharmacyApi.create(form);
      navigate('/pharmacy');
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
          <h1>Add Medicine</h1>
          <p>Register a new medicine batch into the hospital pharmacy inventory.</p>
        </div>
        <Link to="/pharmacy" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Pharmacy
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body">
          <div className="form-grid">
            <Input label="Medicine Name" name="name" value={form.name} onChange={handleChange} required />
            <Input label="Generic Name" name="generic_name" value={form.generic_name} onChange={handleChange} />
            <Input label="Category" name="category" value={form.category} onChange={handleChange} required />
            <Input label="Manufacturer" name="manufacturer" value={form.manufacturer} onChange={handleChange} />
            <Input label="Batch Number" name="batch_number" value={form.batch_number} onChange={handleChange} required />
            <Input label="Unit" name="unit" value={form.unit} onChange={handleChange} placeholder="Tablet, Capsule, Vial" />
            <Input label="Unit Price (Rs.)" name="unit_price" type="number" step="0.01" value={form.unit_price} onChange={handleChange} required />
            <Input label="Initial Stock Qty" name="stock_quantity" type="number" value={form.stock_quantity} onChange={handleChange} required />
            <Input label="Reorder Level" name="reorder_level" type="number" value={form.reorder_level} onChange={handleChange} />
            <Input label="Expiry Date" name="expiry_date" type="date" value={form.expiry_date} onChange={handleChange} required />
          </div>

          <div className="form-actions">
            <Link to="/pharmacy" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Save Medicine</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
