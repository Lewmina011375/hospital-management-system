import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import billingService from '../../services/billingService';
import patientService from '../../services/patientService';
import { extractError } from '../../services/api';
import { formatCurrency, todayISO } from '../../utils/formatDate';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const EMPTY_ITEM = { item_type: 'Consultation', description: '', quantity: 1, unit_price: 0 };

export default function CreateBill() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [patientId, setPatientId] = useState('');
  const [discount, setDiscount] = useState('0');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    patientService.getAll().then(setPatients).catch((err) => setError(extractError(err)));
  }, []);

  const updateItem = (idx, field, value) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  };

  const subtotal = items.reduce(
    (sum, it) => sum + Number(it.quantity || 0) * Number(it.unit_price || 0),
    0
  );
  const taxAmount = subtotal * 0.05;
  const totalAmount = Math.max(0, subtotal + taxAmount - Number(discount || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await billingService.create({
        patient_id: patientId,
        bill_date: todayISO(),
        tax_amount: Number(taxAmount.toFixed(2)),
        discount_amount: Number(discount || 0),
        notes,
        items: items.filter((i) => i.description.trim()),
      });
      navigate('/billing');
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
          <h1>Generate Invoice</h1>
          <p>Include consultation, laboratory, pharmacy, and admission charges.</p>
        </div>
        <Link to="/billing" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Billing
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <form onSubmit={handleSubmit} className="card-body stack-md">
          <div className="form-grid">
            <Input
              label="Patient"
              type="select"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              required
              options={[
                { value: '', label: 'Select patient' },
                ...patients.map((p) => ({ value: p.id, label: `${p.first_name} ${p.last_name} (${p.patient_code})` })),
              ]}
            />
            <Input
              label="Discount (Rs.)"
              type="number"
              step="0.01"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </div>

          <div>
            <div className="row-gap" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
              <h4 style={{ fontSize: 14, fontWeight: 700 }}>Line Items</h4>
              <Button variant="secondary" size="sm" onClick={() => setItems((prev) => [...prev, { ...EMPTY_ITEM }])}>
                <Plus size={14} /> Add Charge
              </Button>
            </div>
            <div className="stack-sm">
              {items.map((item, idx) => (
                <div key={idx} className="form-grid" style={{ padding: 12, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <Input
                    label="Charge Type"
                    type="select"
                    value={item.item_type}
                    onChange={(e) => updateItem(idx, 'item_type', e.target.value)}
                    options={['Consultation', 'Laboratory', 'Pharmacy', 'Admission', 'Procedure', 'Other'].map((t) => ({ value: t, label: t }))}
                  />
                  <Input
                    label="Description"
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    required
                  />
                  <Input
                    label="Quantity"
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    required
                  />
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                    <Input
                      label="Unit Price (Rs.)"
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unit_price}
                      onChange={(e) => updateItem(idx, 'unit_price', e.target.value)}
                      required
                    />
                    {items.length > 1 && (
                      <Button variant="ghost" size="sm" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}>
                        <Trash2 size={15} color="#dc2626" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Input label="Notes" type="textarea" value={notes} onChange={(e) => setNotes(e.target.value)} />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <div style={{ width: 250 }} className="stack-sm">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>{formatCurrency(subtotal)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax (5%)</span><strong>{formatCurrency(taxAmount)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><strong>-{formatCurrency(discount)}</strong></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: 6, fontSize: 16 }}>
                <strong>Total</strong><strong>{formatCurrency(totalAmount)}</strong>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <Link to="/billing" className="btn btn-secondary">Cancel</Link>
            <Button type="submit" loading={saving}>Generate Invoice</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
