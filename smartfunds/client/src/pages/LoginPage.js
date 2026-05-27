import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { passwordStrength, pwStrengthColor, pwStrengthLabel } from '../utils/helpers';
import Avatar from '../components/Avatar';

const DEMO_ACCOUNTS = [
  { name: 'Alex Rivera',  email: 'alex@demo.com',   password: 'Admin@123', role: 'admin' },
  { name: 'Priya Sharma', email: 'priya@demo.com',  password: 'Admin@123', role: 'admin' },
  { name: 'Jordan Kim',   email: 'jordan@demo.com', password: 'User@123',  role: 'user'  },
  { name: 'Sam Patel',    email: 'sam@demo.com',    password: 'User@123',  role: 'user'  },
];

const LoginPage = () => {
  const { user, login, register } = useAuth();
  const toast    = useToast();
  const navigate = useNavigate();

  const [tab,     setTab]     = useState('signin');
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [pwStr,   setPwStr]   = useState(0);

  const [signIn, setSignIn] = useState({ email: '', password: '' });
  const [reg,    setReg]    = useState({ name: '', email: '', password: '', confirm: '', role: 'user' });

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(signIn.email, signIn.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally { setLoading(false); }
  };

  const handleDemoLogin = async (account) => {
    setError('');
    setLoading(true);
    try {
      await login(account.email, account.password);
      navigate('/dashboard');
    } catch (err) {
      setError('Demo login failed — make sure the server is running and the database is seeded.');
    } finally { setLoading(false); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (reg.password !== reg.confirm) { setError('Passwords do not match.'); return; }
    if (reg.password.length < 6)      { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await register(reg.name, reg.email, reg.password, reg.role);
      toast.success('Welcome, ' + reg.name + '!');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span className="logo-dot" />
          SmartFunds
        </div>
        <p className="login-sub">Expense Tracking &amp; Management System</p>

        <div className="tab-row">
          <button className={`tab-btn${tab === 'signin'   ? ' active' : ''}`} onClick={() => { setTab('signin');   setError(''); }}>Sign In</button>
          <button className={`tab-btn${tab === 'register' ? ' active' : ''}`} onClick={() => { setTab('register'); setError(''); }}>Register</button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {tab === 'signin' && (
          <>
            <form onSubmit={handleSignIn}>
              <div className="form-row">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="you@smartfunds.io"
                  value={signIn.email} onChange={(e) => setSignIn({ ...signIn, email: e.target.value })} required />
              </div>
              <div className="form-row">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="••••••••"
                  value={signIn.password} onChange={(e) => setSignIn({ ...signIn, password: e.target.value })} required />
              </div>
              <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
            </form>

            <div className="divider" />
            <p style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'center', marginBottom: 10 }}>
              — or use a demo account —
            </p>
            <div className="demo-list">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.email} className="demo-btn" onClick={() => handleDemoLogin(acc)} disabled={loading}>
                  <Avatar name={acc.name} seed={acc.email} size="sm" />
                  <div>
                    <div className="demo-name">{acc.name}</div>
                    <div className="demo-role">{acc.role === 'admin' ? '👑 Group Leader' : '👤 Member'} · {acc.email}</div>
                  </div>
                  <span className={`tag ${acc.role === 'admin' ? 'tag-purple' : 'tag-green'}`} style={{ marginLeft: 'auto' }}>
                    {acc.role === 'admin' ? 'Admin' : 'User'}
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {tab === 'register' && (
          <form onSubmit={handleRegister}>
            <div className="two-col">
              <div className="form-row">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="Jane Doe"
                  value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} required />
              </div>
              <div className="form-row">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="jane@company.com"
                  value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} required />
              </div>
            </div>

            <div className="form-row">
              <label className="form-label">Role *</label>
              <select className="form-select" value={reg.role} onChange={(e) => setReg({ ...reg, role: e.target.value })}>
                <option value="user">Member — standard access</option>
                <option value="admin">Group Leader — full admin access</option>
              </select>
              <div className="form-hint">Group Leaders can create expenses, manage users, and view all data.</div>
            </div>

            <div className="two-col">
              <div className="form-row">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min. 6 characters"
                  value={reg.password}
                  onChange={(e) => { setReg({ ...reg, password: e.target.value }); setPwStr(passwordStrength(e.target.value)); }}
                  required />
                {reg.password && (
                  <>
                    <div className="pw-strength" style={{ width: `${[0,40,70,100][pwStr]}%`, background: pwStrengthColor(pwStr) }} />
                    <div className="form-hint" style={{ color: pwStrengthColor(pwStr) }}>{pwStrengthLabel(pwStr)}</div>
                  </>
                )}
              </div>
              <div className="form-row">
                <label className="form-label">Confirm Password *</label>
                <input className="form-input" type="password" placeholder="Repeat password"
                  value={reg.confirm} onChange={(e) => setReg({ ...reg, confirm: e.target.value })} required />
              </div>
            </div>

            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
