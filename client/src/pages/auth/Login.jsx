import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, Lock } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { extractError } from '../../services/api';
import { APP_NAME } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function Login() {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(form);
      navigate('/dashboard');
    } catch (err) {
      setError(extractError(err));
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-hero">
        <div className="row-gap">
          <div className="sidebar-brand-icon" style={{ width: 42, height: 42 }}>
            <Activity size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700 }}>{APP_NAME}</h2>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>
              Integrated Hospital Operations
            </span>
          </div>
        </div>

        <div>
          <h1>Modern clinical care, streamlined across every department.</h1>
          <p>
            Centralize patient records, scheduling, laboratory diagnostics,
            pharmacy inventory, billing, and staff operations in one secure
            role-based platform.
          </p>
          <div className="auth-feature-list">
            <div className="auth-feature-item">Patient &amp; EMR Tracking</div>
            <div className="auth-feature-item">Smart Scheduling</div>
            <div className="auth-feature-item">Lab &amp; Pharmacy Alerts</div>
            <div className="auth-feature-item">Billing &amp; Analytics</div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
          Protected by role-based access control &amp; automatic session timeout.
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-card">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
              Sign in to your account
            </h2>
            <p style={{ fontSize: 13, color: '#64748b' }}>
              Enter your hospital username or email and password.
            </p>
          </div>

          {error && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack-md">
            <Input
              label="Username or Email"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="e.g. admin or admin@hms.local"
              autoComplete="username"
              required
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Lock size={13} /> Encrypted session
              </span>
              <Link to="/forgot-password" style={{ fontSize: 12.5, fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>

            <Button type="submit" loading={loading} style={{ width: '100%', padding: '11px 16px' }}>
              Login
            </Button>
          </form>

          <div
            style={{
              marginTop: 18,
              textAlign: 'center',
              fontSize: 13,
              color: '#475569',
            }}
          >
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ fontWeight: 600 }}>
              Create account
            </Link>
          </div>

          <div
            style={{
              marginTop: 16,
              paddingTop: 14,
              borderTop: '1px solid #e2e8f0',
              fontSize: 12,
              color: '#64748b',
            }}
          >
            Demo accounts:{' '}
            <strong>admin</strong>, <strong>dr.perera</strong>,{' '}
            <strong>reception</strong>, <strong>labtech</strong>,{' '}
            <strong>pharmacist</strong>, <strong>accountant</strong> — password:{' '}
            <code>Password@123</code>
          </div>
        </div>
      </div>
    </div>
  );
}
