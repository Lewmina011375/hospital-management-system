import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, Plus, Search } from 'lucide-react';
import { extractError, pharmacyApi } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatDate';
import useAuth from '../../hooks/useAuth';
import Loader from '../../components/common/Loader';
import Table from '../../components/common/Table';

export default function MedicineList() {
  const { hasRole } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [alertFilter, setAlertFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMedicines = useCallback(async () => {
    setLoading(true);
    try {
      const data = await pharmacyApi.list({ search, alert: alertFilter });
      setMedicines(data);
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  }, [search, alertFilter]);

  useEffect(() => {
    const t = setTimeout(loadMedicines, 200);
    return () => clearTimeout(t);
  }, [loadMedicines]);

  const columns = [
    { header: 'Code', key: 'medicine_code' },
    {
      header: 'Medicine',
      render: (r) => (
        <div>
          <strong>{r.name}</strong>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.generic_name || r.category}</div>
        </div>
      ),
    },
    { header: 'Batch', key: 'batch_number' },
    { header: 'Unit Price', render: (r) => formatCurrency(r.unit_price) },
    {
      header: 'Stock',
      render: (r) => (
        <span style={{ fontWeight: 700, color: r.is_low_stock ? '#dc2626' : '#0f172a' }}>
          {r.stock_quantity} {r.unit}
        </span>
      ),
    },
    { header: 'Expiry Date', render: (r) => formatDate(r.expiry_date) },
    {
      header: 'Alerts',
      render: (r) => (
        <div className="row-gap">
          {Boolean(r.is_low_stock) && <span className="badge badge-danger">Low Stock</span>}
          {Boolean(r.is_expired) ? (
            <span className="badge badge-danger">Expired</span>
          ) : Boolean(r.is_expiring_soon) ? (
            <span className="badge badge-warning">Expiring Soon</span>
          ) : null}
          {!r.is_low_stock && !r.is_expiring_soon && !r.is_expired && (
            <span className="badge badge-success">Healthy</span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Pharmacy Inventory</h1>
          <p>Monitor medicine catalog, stock levels, batch numbers, and expiry alerts.</p>
        </div>
        <div className="header-actions">
          <Link to="/pharmacy/stock" className="btn btn-secondary">
            <Boxes size={15} /> Stock &amp; Dispensing
          </Link>
          {hasRole('Administrator', 'Pharmacist') && (
            <Link to="/pharmacy/add" className="btn btn-primary">
              <Plus size={15} /> Add Medicine
            </Link>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="card">
        <div className="card-header">
          <div className="toolbar" style={{ width: '100%' }}>
            <div className="search-box">
              <Search size={16} />
              <input
                className="form-input"
                placeholder="Search medicine name, generic, or batch..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="row-gap">
              <select
                className="form-select"
                style={{ width: 190 }}
                value={alertFilter}
                onChange={(e) => setAlertFilter(e.target.value)}
              >
                <option value="">All Items</option>
                <option value="low">Low Stock Only</option>
                <option value="expiry">Expiring ≤ 30 Days</option>
              </select>
            </div>
          </div>
        </div>
        {loading ? (
          <Loader label="Loading pharmacy inventory..." />
        ) : (
          <>
            {medicines.some((m) => m.is_low_stock || m.is_expiring_soon) && (
              <div className="alert alert-warning" style={{ margin: '14px 20px 0' }}>
                <AlertTriangle size={16} />
                <span>Some medicines require restocking or are nearing expiry within 30 days.</span>
              </div>
            )}
            <Table columns={columns} data={medicines} />
          </>
        )}
      </div>
    </div>
  );
}
