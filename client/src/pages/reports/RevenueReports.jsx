import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { extractError, reportApi } from '../../services/api';
import { getBadgeClass } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';

export default function RevenueReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    reportApi
      .revenue()
      .then(setData)
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Generating revenue reports..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Revenue Reports</h1>
          <p>Financial overview of billed invoices, collected payments, and balances.</p>
        </div>
        <Button variant="secondary" className="no-print" onClick={() => window.print()}>
          <Printer size={15} /> Print Report
        </Button>
      </div>

      <div className="tabs no-print">
        <Link to="/reports/patients" className="tab-btn">Patient &amp; Appointments</Link>
        <Link to="/reports/revenue" className="tab-btn active">Revenue Reports</Link>
        <Link to="/reports/pharmacy" className="tab-btn">Pharmacy &amp; Lab Reports</Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-stats">
        <div className="stat-card">
          <div>
            <div className="stat-label">Invoices Generated</div>
            <div className="stat-value">{data?.summary?.invoice_count ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Billed</div>
            <div className="stat-value">{formatCurrency(data?.summary?.total_billed)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Collected</div>
            <div className="stat-value" style={{ color: '#059669' }}>
              {formatCurrency(data?.summary?.total_collected)}
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Outstanding Balance</div>
            <div className="stat-value" style={{ color: '#dc2626' }}>
              {formatCurrency(data?.summary?.total_outstanding)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><h3>Payments by Method</h3></div>
          <Table
            data={data?.byMethod || []}
            rowKey="payment_method"
            columns={[
              { header: 'Method', key: 'payment_method' },
              { header: 'Transactions', key: 'count' },
              { header: 'Total', render: (r) => formatCurrency(r.total) },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header"><h3>Revenue by Charge Category</h3></div>
          <Table
            data={data?.byItemType || []}
            rowKey="item_type"
            columns={[
              { header: 'Category', key: 'item_type' },
              { header: 'Line Items', key: 'count' },
              { header: 'Total', render: (r) => formatCurrency(r.total) },
            ]}
          />
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h3>Recent Invoices</h3></div>
        <Table
          data={data?.invoices || []}
          rowKey="invoice_number"
          columns={[
            { header: 'Invoice #', key: 'invoice_number' },
            { header: 'Patient', key: 'patient_name' },
            { header: 'Date', render: (r) => formatDate(r.bill_date) },
            { header: 'Total', render: (r) => formatCurrency(r.total_amount) },
            { header: 'Paid', render: (r) => formatCurrency(r.paid_amount) },
            { header: 'Status', render: (r) => <span className={`badge ${getBadgeClass(r.payment_status)}`}>{r.payment_status}</span> },
          ]}
        />
      </div>
    </div>
  );
}
