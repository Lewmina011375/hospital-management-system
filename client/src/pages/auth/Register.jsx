import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, AlertCircle, Lock } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { extractError } from '../../services/api';
import { APP_NAME, ROLES } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const SELF_REGISTER_ROLES = ROLES.filter((role) => role !== 'Administrator');

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    username: '',
    email: '',
    phone: '',
    role: 'Receptionist',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      await register({
        full_name: form.full_name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        role: form.role,
        password: form.password,
      });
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
            Create your staff account to access patient registration, scheduling,
            laboratory diagnostics, pharmacy inventory, and billing workflows.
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
        <div className="auth-card" style={{ maxWidth: 460 }}>
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
              Create an account
            </h2>
            <p style={{ fontSize: 13, color: '#64748b' }}>
              Register a new hospital staff account to get started.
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
              label="Full Name"
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="e.g. Kasun Perera"
              autoComplete="name"
              required
            />

            <div className="form-grid" style={{ gap: 12 }}>
              <Input
                label="Username"
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder="e.g. kasun.p"
                autoComplete="username"
                required
              />
              <Input
                label="Phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+94-77-123-4567"
                autoComplete="tel"
              />
            </div>

            <Input
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. kasun@hms.local"
              autoComplete="email"
              required
            />

            <Input
              label="Role"
              name="role"
              type="select"
              value={form.role}
              onChange={handleChange}
              options={SELF_REGISTER_ROLES.map((r) => ({ value: r, label: r }))}
              required
            />

            <div className="form-grid" style={{ gap: 12 }}>
              <Input
                label="Password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Min 8 characters"
                autoComplete="new-password"
                minLength={8}
                required
              />
              <Input
                label="Confirm Password"
                name="confirmPassword"
                type="password"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Re-enter password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Lock size={13} /> Encrypted password
              </span>
              <span style={{ fontSize: 11.5, color: '#64748b' }}>
                Admin roles assigned internally
              </span>
            </div>

            <Button type="submit" loading={loading} style={{ width: '100%', padding: '11px 16px' }}>
              Create Account
            </Button>
          </form>

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid #e2e8f0',
              textAlign: 'center',
              fontSize: 13,
              color: '#475569',
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 600 }}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
