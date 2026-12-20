import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import billingService from '../../services/billingService';
import { extractError } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';

export default function PaymentList() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    billingService
      .getPayments()
      .then(setPayments)
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  const totalCollected = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payment History</h1>
          <p>Recorded patient payments and receipt audit trail. Total collected: <strong>{formatCurrency(totalCollected)}</strong></p>
        </div>
        <Link to="/billing" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Invoices
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        {loading ? (
          <Loader label="Loading payments..." />
        ) : (
          <Table
            data={payments}
            emptyMessage="No payments recorded yet."
            columns={[
              { header: 'Receipt #', key: 'receipt_number' },
              { header: 'Invoice #', key: 'invoice_number' },
              { header: 'Patient', key: 'patient_name' },
              { header: 'Method', render: (r) => <span className="badge badge-info">{r.payment_method}</span> },
              { header: 'Amount', render: (r) => <strong>{formatCurrency(r.amount)}</strong> },
              { header: 'Date', render: (r) => formatDateTime(r.payment_date) },
              { header: 'Received By', render: (r) => r.received_by_name || '—' },
            ]}
          />
        )}
      </div>
    </div>
  );
}
