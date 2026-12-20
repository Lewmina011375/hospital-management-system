import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { extractError, reportApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatDate';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';

export default function PharmacyReports() {
  const [data, setData] = useState(null);
  const [labData, setLabData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      reportApi.pharmacy(),
      reportApi.laboratory().catch(() => []),
    ])
      .then(([pharm, lab]) => {
        setData(pharm);
        setLabData(lab);
      })
      .catch((err) => setError(extractError(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader label="Generating pharmacy reports..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Pharmacy &amp; Laboratory Reports</h1>
          <p>Inventory valuation, expiry risk list, low-stock alerts, and lab volume.</p>
        </div>
        <Button variant="secondary" className="no-print" onClick={() => window.print()}>
          <Printer size={15} /> Print Report
        </Button>
      </div>

      <div className="tabs no-print">
        <Link to="/reports/patients" className="tab-btn">Patient &amp; Appointments</Link>
        <Link to="/reports/revenue" className="tab-btn">Revenue Reports</Link>
        <Link to="/reports/pharmacy" className="tab-btn active">Pharmacy &amp; Lab Reports</Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="grid-stats">
        <div className="stat-card">
          <div>
            <div className="stat-label">Catalog Items</div>
            <div className="stat-value">{data?.summary?.total_items ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Total Stock Units</div>
            <div className="stat-value">{data?.summary?.total_units ?? 0}</div>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <div className="stat-label">Inventory Valuation</div>
            <div className="stat-value">{formatCurrency(data?.summary?.inventory_value)}</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><h3>Low Stock Alerts</h3></div>
          <Table
            data={data?.lowStock || []}
            rowKey="medicine_code"
            columns={[
              { header: 'Code', key: 'medicine_code' },
              { header: 'Medicine', key: 'name' },
              { header: 'Stock', key: 'stock_quantity' },
              { header: 'Reorder Level', key: 'reorder_level' },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header"><h3>Expiring Within 45 Days</h3></div>
          <Table
            data={data?.expiring || []}
            rowKey="medicine_code"
            columns={[
              { header: 'Medicine', key: 'name' },
              { header: 'Batch', key: 'batch_number' },
              { header: 'Stock', key: 'stock_quantity' },
              { header: 'Expiry', render: (r) => formatDate(r.expiry_date) },
            ]}
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header"><h3>Valuation by Category</h3></div>
          <Table
            data={data?.byCategory || []}
            rowKey="category"
            columns={[
              { header: 'Category', key: 'category' },
              { header: 'Items', key: 'item_count' },
              { header: 'Units', key: 'total_units' },
              { header: 'Value', render: (r) => formatCurrency(r.category_value) },
            ]}
          />
        </div>
        <div className="card">
          <div className="card-header"><h3>Laboratory Summary</h3></div>
          <Table
            data={labData}
            rowKey="category"
            emptyMessage="No laboratory report data available."
            columns={[
              { header: 'Status', key: 'report_status' },
              { header: 'Category', key: 'category' },
              { header: 'Tests', key: 'count' },
              { header: 'Total Fees', render: (r) => formatCurrency(r.total_fees) },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
