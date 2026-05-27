import React, { useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import { formatDate, passwordStrength, pwStrengthColor, pwStrengthLabel } from '../utils/helpers';

const ProfilePage = () => {
  const { user, updateUser, isAdmin } = useAuth();
  const toast = useToast();

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [pw,      setPw]      = useState({ current: '', newpw: '', confirm: '' });
  const [pwStr,   setPwStr]   = useState(0);
  const [saving1, setSaving1] = useState(false);
  const [saving2, setSaving2] = useState(false);

  const setP = (k) => (e) => setProfile(p => ({ ...p, [k]: e.target.value }));
  const setPW = (k) => (e) => setPw(p => ({ ...p, [k]: e.target.value }));

  /* ── Update profile info ── */
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving1(true);
    try {
      const res = await api.put('/auth/update-profile', { name: profile.name, email: profile.email });
      updateUser(res.data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving1(false); }
  };

  /* ── Change password ── */
  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (pw.newpw.length < 6)        { toast.error('New password must be at least 6 characters'); return; }
    if (pw.newpw !== pw.confirm)     { toast.error('Passwords do not match'); return; }
    setSaving2(true);
    try {
      await api.put('/auth/update-profile', { password: pw.newpw });
      toast.success('Password changed!');
      setPw({ current: '', newpw: '', confirm: '' });
      setPwStr(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally { setSaving2(false); }
  };

  return (
    <div className="fade-in">
      {/* Profile header card */}
      <div className="card mb-20">
        <div className="profile-header">
          <Avatar name={user?.name} seed={user?._id} size="xl" />
          <div>
            <div style={{ fontFamily: 'var(--font-head)', fontSize: 20, fontWeight: 700 }}>{user?.name}</div>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{user?.email}</div>
            <div style={{ marginTop: 8 }}>
              <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-user'}`}>
                {isAdmin ? 'Group Leader' : 'Member'}
              </span>
            </div>
          </div>
          <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Member since</div>
            <div style={{ fontSize: 14, fontWeight: 500, marginTop: 2 }}>{formatDate(user?.createdAt)}</div>
          </div>
        </div>

        {/* Stats row */}
        <div className="three-col">
          {[
            ['Role',       isAdmin ? 'Group Leader' : 'Member', 'var(--accent2)'],
            ['Account',    'Active',                            'var(--green)'],
            ['Access',     isAdmin ? 'Full Admin' : 'Standard', 'var(--blue)'],
          ].map(([label, val, color]) => (
            <div key={label} style={{ background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', padding: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.4px', marginBottom: 6 }}>{label}</div>
              <div style={{ fontSize: 15, fontWeight: 600, color }}>{val}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Edit profile */}
        <div className="card">
          <div className="card-title">✎ Edit Profile</div>
          <form onSubmit={handleProfileSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" value={profile.name} onChange={setP('name')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" value={profile.email} onChange={setP('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <input className="form-control" value={isAdmin ? 'Group Leader' : 'Member'} disabled style={{ opacity: 0.6 }} />
              <div className="form-hint">Role can only be changed by another admin.</div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving1}>
              {saving1 ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card">
          <div className="card-title">🔐 Change Password</div>
          <form onSubmit={handlePasswordSave}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                className="form-control"
                type="password"
                value={pw.newpw}
                placeholder="Min. 6 characters"
                onChange={(e) => { setPW('newpw')(e); setPwStr(passwordStrength(e.target.value)); }}
              />
              {pw.newpw && (
                <>
                  <div className="pw-strength-bar" style={{ width: `${[0,40,70,100][pwStr]}%`, background: pwStrengthColor(pwStr) }} />
                  <div className="form-hint" style={{ color: pwStrengthColor(pwStr) }}>{pwStrengthLabel(pwStr)}</div>
                </>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input className="form-control" type="password" value={pw.confirm} placeholder="Repeat new password" onChange={setPW('confirm')} />
              {pw.confirm && pw.newpw !== pw.confirm && (
                <div className="form-error">Passwords do not match</div>
              )}
            </div>
            <button className="btn btn-primary" type="submit" disabled={saving2 || !pw.newpw}>
              {saving2 ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
