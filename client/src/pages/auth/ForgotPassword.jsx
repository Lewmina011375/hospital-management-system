import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import authService from '../../services/authService';
import { extractError } from '../../services/api';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

export default function ForgotPassword() {
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setMessage(res.message);
      if (res.data?.resetToken) {
        setToken(res.data.resetToken);
      }
      setStep('reset');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const res = await authService.resetPassword(token, newPassword);
      setMessage(res.message);
      setStep('done');
    } catch (err) {
      setError(extractError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-panel" style={{ minHeight: '100vh' }}>
      <div className="auth-card">
        <Link
          to="/login"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            fontWeight: 600,
            marginBottom: 18,
          }}
        >
          <ArrowLeft size={15} /> Back to login
        </Link>

        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          Password Management
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
          Request a reset token and choose a new password (minimum 8 characters).
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 14 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {message && (
          <div className="alert alert-success" style={{ marginBottom: 14 }}>
            <CheckCircle2 size={16} />
            <span>{message}</span>
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="stack-md">
            <Input
              label="Account Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@hms.local"
              required
            />
            <Button type="submit" loading={loading} style={{ width: '100%' }}>
              Send Reset Token
            </Button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="stack-md">
            <Input
              label="Reset Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your reset token"
              required
            />
            <Input
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              required
            />
            <Button type="submit" loading={loading} style={{ width: '100%' }}>
              Reset Password
            </Button>
          </form>
        )}

        {step === 'done' && (
          <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
            Return to Sign In
          </Link>
        )}
      </div>
    </div>
  );
}
