import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import ProgressBar from '../components/ProgressBar';
import { formatDate, passwordStrength, pwStrengthColor, pwStrengthLabel } from '../utils/helpers';

/* ── User Form used for both Add & Edit ── */
const UserForm = ({ initial = {}, onSubmit, onClose, loading, isSelf = false }) => {
  const isEdit = !!initial._id;
  const [form, setForm] = useState({
    name:     initial.name     || '',
    email:    initial.email    || '',
    role:     initial.role     || 'user',
    password: '',
    confirm:  '',
  });
  const [pwStr, setPwStr] = useState(0);
  const [err,   setErr]   = useState('');

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    setErr('');
    if (!isEdit && form.password.length < 6) { setErr('Password must be at least 6 characters.'); return; }
    if (form.password && form.password !== form.confirm) { setErr('Passwords do not match.'); return; }
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      {err && <div className="alert alert-error mb-12">{err}</div>}

      <div className="two-col">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input className="form-control" value={form.name} onChange={set('name')} placeholder="Jane Doe" required />
        </div>
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input className="form-control" type="email" value={form.email} onChange={set('email')} placeholder="jane@company.com" required />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Role *</label>
        <select className="form-control" value={form.role} onChange={set('role')} disabled={isSelf}>
          <option value="user">Member — standard access</option>
          <option value="admin">Group Leader — full admin access</option>
        </select>
        {isSelf
          ? <div className="form-hint">You cannot change your own role.</div>
          : <div className="form-hint">Group Leaders can create expenses, manage users, and view all data.</div>
        }
      </div>

      <div className="two-col">
        <div className="form-group">
          <label className="form-label">{isEdit ? 'New Password' : 'Password *'} {isEdit && <span style={{ color: 'var(--muted)' }}>(blank = keep current)</span>}</label>
          <input
            className="form-control"
            type="password"
            value={form.password}
            onChange={(e) => { set('password')(e); setPwStr(passwordStrength(e.target.value)); }}
            placeholder={isEdit ? 'Leave blank to keep current' : 'Min. 6 characters'}
            required={!isEdit}
          />
          {form.password && (
            <>
              <div className="pw-strength-bar" style={{ width: `${[0,40,70,100][pwStr]}%`, background: pwStrengthColor(pwStr) }} />
              <div className="form-hint" style={{ color: pwStrengthColor(pwStr) }}>{pwStrengthLabel(pwStr)}</div>
            </>
          )}
        </div>
        <div className="form-group">
          <label className="form-label">Confirm Password {isEdit && <span style={{ color: 'var(--muted)' }}>(if changing)</span>}</label>
          <input className="form-control" type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" required={!isEdit} />
        </div>
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : isEdit ? 'Save Changes' : `Add ${form.role === 'admin' ? 'Group Leader' : 'Member'} →`}
        </button>
      </div>
    </form>
  );
};

/* ── Main Users Page ── */
const UsersPage = () => {
  const { user: me } = useAuth();
  const toast = useToast();

  const [users,    setUsers]    = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [modal,    setModal]    = useState(null); // 'add-user'|'add-leader'|'edit'|'delete'
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [uRes, eRes] = await Promise.all([api.get('/users'), api.get('/expenses')]);
      setUsers(uRes.data.users);
      setExpenses(eRes.data.expenses);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const expensesForUser = (uid) => expenses.filter(e => e.assignedTo?._id === uid || e.assignedTo === uid);

  const openAdd    = (role) => { setSelected({ role }); setModal('add'); };
  const openEdit   = (u)    => { setSelected(u);        setModal('edit'); };
  const openDelete = (u)    => { setSelected(u);        setModal('delete'); };
  const closeModal = ()     => { setModal(null); setSelected(null); };

  /* ── Add User ── */
  const handleAdd = async (form) => {
    setSaving(true);
    try {
      const res = await api.post('/users', form);
      setUsers(prev => [res.data.user, ...prev]);
      toast.success(res.data.message);
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add user');
    } finally { setSaving(false); }
  };

  /* ── Edit User ── */
  const handleEdit = async (form) => {
    setSaving(true);
    try {
      const payload = { name: form.name, email: form.email, role: selected._id === me._id ? me.role : form.role };
      if (form.password) payload.password = form.password;
      const res = await api.put(`/users/${selected._id}`, payload);
      setUsers(prev => prev.map(u => u._id === selected._id ? res.data.user : u));
      toast.success('User updated!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  /* ── Delete User ── */
  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await api.delete(`/users/${selected._id}`);
      setUsers(prev => prev.filter(u => u._id !== selected._id));
      toast.warning(res.data.message);
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setSaving(false); }
  };

  const admins  = users.filter(u => u.role === 'admin');
  const members = users.filter(u => u.role === 'user');

  if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading users…</span></div>;

  return (
    <div className="fade-in">
      {/* ── Group Leaders Table ── */}
      <div className="card mb-20">
        <div className="card-title">
          <div className="card-title-left">
            <span>Group Leaders</span>
            <span className="tag tag-purple">{admins.length}</span>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => openAdd('admin')}>+ Add Group Leader</button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((u) => (
                <tr key={u._id}>
                  <td>
                    <div className="flex-center gap-10">
                      <Avatar name={u.name} seed={u._id} size="md" />
                      <div>
                        <div className="td-main">{u.name}</div>
                        {u._id === me._id && <span className="tag tag-purple" style={{ marginTop: 3 }}>You</span>}
                      </div>
                    </div>
                  </td>
                  <td className="text-muted">{u.email}</td>
                  <td className="text-muted" style={{ fontSize: 12 }}>{formatDate(u.createdAt)}</td>
                  <td><span className="badge badge-admin">Group Leader</span></td>
                  <td>
                    <div className="flex-center gap-6">
                      <button className="btn btn-ghost btn-xs" onClick={() => openEdit(u)}>✎ Edit</button>
                      {u._id !== me._id && (
                        <button className="btn btn-danger btn-xs" onClick={() => openDelete(u)}>✕ Remove</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Members Cards ── */}
      <div className="card">
        <div className="card-title">
          <div className="card-title-left">
            <span>Team Members</span>
            <span className="tag tag-green">{members.length}</span>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => openAdd('user')}>+ Add Member</button>
        </div>

        {members.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <div className="empty-title">No members yet</div>
            <div className="empty-sub">Add members using the button above</div>
          </div>
        ) : (
          <div className="grid-auto">
            {members.map((u) => {
              const ue   = expensesForUser(u._id);
              const done = ue.filter(e => e.status === 'Completed').length;
              const avgP = ue.length > 0 ? Math.round(ue.reduce((s, e) => s + e.progress, 0) / ue.length) : 0;
              return (
                <div key={u._id} className="card" style={{ margin: 0, padding: 18 }}>
                  <div className="flex-center gap-12 mb-12">
                    <Avatar name={u.name} seed={u._id} size="lg" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="td-main" style={{ fontSize: 14.5 }}>{u.name}</div>
                      <div className="td-sub" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>Joined {formatDate(u.createdAt)}</div>
                    </div>
                  </div>

                  <div className="divider" style={{ margin: '0 0 12px' }} />

                  <div className="three-col" style={{ textAlign: 'center', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--accent2)' }}>{ue.length}</div>
                      <div style={{ fontSize: 10, color: 'var(--muted)' }}>Assigned</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--green)' }}>{done}</div>
                      <div style={{ fontSize: 10, color: 'var(--muted)' }}>Done</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 600, color: 'var(--blue)' }}>{avgP}%</div>
                      <div style={{ fontSize: 10, color: 'var(--muted)' }}>Avg</div>
                    </div>
                  </div>

                  <ProgressBar value={avgP} height={6} />

                  <div className="flex-center gap-6" style={{ marginTop: 12 }}>
                    <button className="btn btn-ghost btn-xs" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openEdit(u)}>✎ Edit</button>
                    <button className="btn btn-danger btn-xs" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openDelete(u)}>✕ Remove</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal
          title={modal === 'add'
            ? (selected?.role === 'admin' ? '👑 Add Group Leader' : '👤 Add Team Member')
            : `✎ Edit — ${selected?.name}`}
          onClose={closeModal}
          size="modal-lg"
        >
          <UserForm
            initial={modal === 'edit' ? selected : { role: selected?.role || 'user' }}
            onSubmit={modal === 'add' ? handleAdd : handleEdit}
            onClose={closeModal}
            loading={saving}
            isSelf={modal === 'edit' && selected?._id === me._id}
          />
        </Modal>
      )}

      {/* Delete Confirm */}
      {modal === 'delete' && selected && (
        <Modal title="🗑 Remove User" onClose={closeModal} size="modal-sm">
          <div className="confirm-box">
            Remove <strong>{selected.name}</strong> ({selected.role === 'admin' ? 'Group Leader' : 'Member'}) from the system?
            {selected.role === 'user' && (
              <><br /><br />All expenses assigned to this user will also be deleted.</>
            )}
            <br /><br />This cannot be undone.
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
              {saving ? 'Removing…' : 'Remove User'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default UsersPage;
