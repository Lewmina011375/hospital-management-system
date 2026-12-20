import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpDown, Pill } from 'lucide-react';
import { extractError, medicalRecordApi, pharmacyApi } from '../../services/api';
import { formatDateTime } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function StockManagement() {
  const { hasRole } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [movements, setMovements] = useState([]);
  const [pendingRx, setPendingRx] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [stockForm, setStockForm] = useState({
    medicine_id: '',
    movement_type: 'IN',
    quantity: '',
    reference_note: '',
  });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [meds, movs, rx] = await Promise.all([
        pharmacyApi.list(),
        pharmacyApi.movements(),
        medicalRecordApi.pendingPrescriptions().catch(() => []),
      ]);
      setMedicines(meds);
      setMovements(movs);
      setPendingRx(rx);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAdjust = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await pharmacyApi.adjustStock(stockForm.medicine_id, stockForm);
      setSuccess('Stock movement recorded successfully.');
      setStockForm({ medicine_id: '', movement_type: 'IN', quantity: '', reference_note: '' });
      await loadAll();
    } catch (err) {
      setError(extractError(err));
    }
  };

  if (loading) return <Loader label="Loading stock management..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Stock Management &amp; Prescriptions</h1>
          <p>Adjust inventory quantities, review audit movements, and process pending prescriptions.</p>
        </div>
        <Link to="/pharmacy" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Inventory
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 14 }}>{error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: 14 }}>{success}</div>}

      <div className="grid-2" style={{ marginBottom: 20 }}>
        {hasRole('Administrator', 'Pharmacist') && (
          <div className="card">
            <div className="card-header">
              <h3 className="row-gap"><ArrowUpDown size={16} /> Record Stock Movement</h3>
            </div>
            <form onSubmit={handleAdjust} className="card-body stack-md">
              <Input
                label="Medicine"
                type="select"
                value={stockForm.medicine_id}
                onChange={(e) => setStockForm((p) => ({ ...p, medicine_id: e.target.value }))}
                required
                options={[
                  { value: '', label: 'Select medicine' },
                  ...medicines.map((m) => ({
                    value: m.id,
                    label: `${m.name} (Stock: ${m.stock_quantity})`,
                  })),
                ]}
              />
              <div className="form-grid">
                <Input
                  label="Movement Type"
                  type="select"
                  value={stockForm.movement_type}
                  onChange={(e) => setStockForm((p) => ({ ...p, movement_type: e.target.value }))}
                  options={[
                    { value: 'IN', label: 'Stock IN (Restock)' },
                    { value: 'OUT', label: 'Stock OUT (Issue)' },
                    { value: 'EXPIRED', label: 'Write-off Expired' },
                    { value: 'ADJUSTMENT', label: 'Audit Adjustment' },
                  ]}
                />
                <Input
                  label="Quantity"
                  type="number"
                  min="1"
                  value={stockForm.quantity}
                  onChange={(e) => setStockForm((p) => ({ ...p, quantity: e.target.value }))}
                  required
                />
              </div>
              <Input
                label="Reference Note"
                placeholder="e.g. PO-2026-104 or ward transfer"
                value={stockForm.reference_note}
                onChange={(e) => setStockForm((p) => ({ ...p, reference_note: e.target.value }))}
              />
              <Button type="submit">Update Stock</Button>
            </form>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <h3 className="row-gap"><Pill size={16} /> Pending Prescriptions</h3>
          </div>
          <Table
            data={pendingRx}
            emptyMessage="No pending prescriptions waiting to be dispensed."
            columns={[
              { header: 'Patient', key: 'patient_name' },
              { header: 'Medicine', key: 'medicine_name' },
              { header: 'Dosage', key: 'dosage' },
              { header: 'Qty', key: 'quantity' },
              { header: 'Doctor', render: (r) => `Dr. ${r.doctor_name}` },
            ]}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent Stock Movements</h3></div>
        <Table
          data={movements}
          emptyMessage="No stock movements recorded yet."
          columns={[
            { header: 'Date', render: (r) => formatDateTime(r.created_at) },
            { header: 'Medicine', key: 'medicine_name' },
            {
              header: 'Type',
              render: (r) => (
                <span className={`badge ${r.movement_type === 'IN' ? 'badge-success' : 'badge-warning'}`}>
                  {r.movement_type}
                </span>
              ),
            },
            { header: 'Qty', key: 'quantity' },
            { header: 'Note', render: (r) => r.reference_note || '—' },
            { header: 'By', render: (r) => r.performed_by_name || '—' },
          ]}
        />
      </div>
    </div>
  );
}
