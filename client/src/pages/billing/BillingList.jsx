import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Plus, Printer, Receipt } from 'lucide-react';
import billingService from '../../services/billingService';
import { extractError } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function BillingList() {
  const [bills, setBills] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [payBill, setPayBill] = useState(null);
  const [receiptBill, setReceiptBill] = useState(null);
  const [payForm, setPayForm] = useState({
    amount: '',
    payment_method: 'Card',
    reference_number: '',
    notes: '',
  });

  const loadBills = useCallback(async () => {
    setLoading(true);
    try {
      const data = await billingService.getAll({ status: statusFilter });
      setBills(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBills();
  }, [loadBills]);

  const openPayModal = (bill) => {
    setPayBill(bill);
    const balance = Math.max(0, Number(bill.total_amount) - Number(bill.paid_amount));
    setPayForm({ amount: balance.toFixed(2), payment_method: 'Card', reference_number: '', notes: '' });
  };

  const openReceipt = async (billId) => {
    try {
      const full = await billingService.getById(billId);
      setReceiptBill(full);
    } catch (err) {
      setError(extractError(err));
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    try {
      await billingService.recordPayment(payBill.id, payForm);
      setPayBill(null);
      await loadBills();
    } catch (err) {
      setError(extractError(err));
    }
  };

  const columns = [
    { header: 'Invoice #', key: 'invoice_number' },
    { header: 'Patient', key: 'patient_name' },
    { header: 'Date', render: (r) => formatDate(r.bill_date) },
    { header: 'Total', render: (r) => formatCurrency(r.total_amount) },
    { header: 'Paid', render: (r) => formatCurrency(r.paid_amount) },
    {
      header: 'Balance',
      render: (r) => formatCurrency(Math.max(0, Number(r.total_amount) - Number(r.paid_amount))),
    },
    { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.payment_status)}`}>{r.payment_status}</span> },
    {
      header: 'Actions',
      render: (r) => (
        <div className="row-gap">
          {r.payment_status !== 'Paid' && (
            <Button size="sm" onClick={() => openPayModal(r)}>
              <CreditCard size={13} /> Receive
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => openReceipt(r.id)}>
            <Printer size={13} /> Receipt
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Billing &amp; Invoices</h1>
          <p>Generate invoices, receive patient payments, and print payment receipts.</p>
        </div>
        <div className="header-actions">
          <Link to="/billing/payments" className="btn btn-secondary">
            <Receipt size={15} /> Payment History
          </Link>
          <Link to="/billing/create" className="btn btn-primary">
            <Plus size={15} /> Generate Bill
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <select
            className="form-select"
            style={{ width: 185 }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Payment Statuses</option>
            <option value="Unpaid">Unpaid</option>
            <option value="Partial">Partial</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
        {loading ? <Loader label="Loading invoices..." /> : <Table columns={columns} data={bills} />}
      </div>

      <Modal isOpen={Boolean(payBill)} title={payBill ? `Receive Payment — ${payBill.invoice_number}` : ''} onClose={() => setPayBill(null)}>
        <form onSubmit={handlePayment} className="stack-md">
          <Input
            label="Amount (Rs.)"
            type="number"
            step="0.01"
            min="0.01"
            value={payForm.amount}
            onChange={(e) => setPayForm((p) => ({ ...p, amount: e.target.value }))}
            required
          />
          <Input
            label="Payment Method"
            type="select"
            value={payForm.payment_method}
            onChange={(e) => setPayForm((p) => ({ ...p, payment_method: e.target.value }))}
            options={['Cash', 'Card', 'Bank Transfer', 'Insurance', 'Online'].map((m) => ({ value: m, label: m }))}
          />
          <Input
            label="Reference / Transaction #"
            value={payForm.reference_number}
            onChange={(e) => setPayForm((p) => ({ ...p, reference_number: e.target.value }))}
          />
          <Input
            label="Notes"
            type="textarea"
            value={payForm.notes}
            onChange={(e) => setPayForm((p) => ({ ...p, notes: e.target.value }))}
          />
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setPayBill(null)}>Cancel</Button>
            <Button type="submit">Confirm Payment</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(receiptBill)}
        title={receiptBill ? `Invoice Receipt — ${receiptBill.invoice_number}` : ''}
        onClose={() => setReceiptBill(null)}
        maxWidth={680}
      >
        {receiptBill && (
          <div className="stack-md">
            <div className="info-grid">
              <div className="info-item"><span>Patient</span><strong>{receiptBill.patient_name}</strong></div>
              <div className="info-item"><span>Invoice Date</span><strong>{formatDate(receiptBill.bill_date)}</strong></div>
              <div className="info-item"><span>Status</span><strong>{receiptBill.payment_status}</strong></div>
            </div>
            <Table
              data={receiptBill.items || []}
              columns={[
                { header: 'Category', key: 'item_type' },
                { header: 'Description', key: 'description' },
                { header: 'Qty', key: 'quantity' },
                { header: 'Price', render: (i) => formatCurrency(i.unit_price) },
                { header: 'Line Total', render: (i) => formatCurrency(i.line_total) },
              ]}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div style={{ width: 240 }} className="stack-sm">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>{formatCurrency(receiptBill.subtotal)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Tax</span><strong>{formatCurrency(receiptBill.tax_amount)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Discount</span><strong>-{formatCurrency(receiptBill.discount_amount)}</strong></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #cbd5e1', paddingTop: 6, fontSize: 16 }}>
                  <strong>Total</strong><strong>{formatCurrency(receiptBill.total_amount)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
                  <span>Paid</span><strong>{formatCurrency(receiptBill.paid_amount)}</strong>
                </div>
              </div>
            </div>
            <div className="form-actions no-print">
              <Button variant="secondary" onClick={() => setReceiptBill(null)}>Close</Button>
              <Button onClick={() => window.print()}><Printer size={14} /> Print Receipt</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
