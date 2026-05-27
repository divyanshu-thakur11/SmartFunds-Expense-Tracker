import React, { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import Avatar from '../components/Avatar';
import ProgressBar from '../components/ProgressBar';
import { formatCurrency, statusBadgeClass, formatDate } from '../utils/helpers';

/* ── Expense Form (create & edit) ── */
const ExpenseForm = ({ initial = {}, onSubmit, onClose, loading, allUsers = [] }) => {
  const [form, setForm] = useState({
    title:       initial.title       || '',
    amount:      initial.amount      || '',
    description: initial.description || '',
    dueDate:     initial.dueDate     ? initial.dueDate.slice(0, 10) : '',
    assignedTo:  initial.assignedTo?._id || initial.assignedTo || '',
    category:    initial.category    || 'Other',
    notes:       initial.notes       || '',
  });

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="two-col">
        <div className="form-group">
          <label className="form-label">Title *</label>
          <input className="form-control" value={form.title} onChange={set('title')} placeholder="e.g. Q2 Marketing" required />
        </div>
        <div className="form-group">
          <label className="form-label">Amount (₹) *</label>
          <input className="form-control" type="number" value={form.amount} onChange={set('amount')} placeholder="0" min="1" required />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea className="form-control" value={form.description} onChange={set('description')} placeholder="Brief description…" />
      </div>

      <div className="two-col">
        <div className="form-group">
          <label className="form-label">Due Date *</label>
          <input className="form-control" type="date" value={form.dueDate} onChange={set('dueDate')} required />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select className="form-control" value={form.category} onChange={set('category')}>
            {['Marketing','Operations','HR','IT','Finance','Other'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Assign To *</label>
        <select className="form-control" value={form.assignedTo} onChange={set('assignedTo')} required>
          <option value="">Select a user…</option>
          {allUsers.map(u => (
            <option key={u._id} value={u._id}>
              {u.name} ({u.role === 'admin' ? 'Group Leader' : 'Member'})
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Notes</label>
        <input className="form-control" value={form.notes} onChange={set('notes')} placeholder="Optional internal notes…" />
      </div>

      <div className="modal-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Saving…' : (initial._id ? 'Save Changes' : 'Create & Notify →')}
        </button>
      </div>
    </form>
  );
};

/* ── Main Expenses Page ── */
const ExpensesPage = () => {
  const { isAdmin, user } = useAuth();
  const toast = useToast();

  const [expenses, setExpenses]   = useState([]);
  const [allUsers, setAllUsers]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [saving,   setSaving]     = useState(false);

  const [modal, setModal]         = useState(null); // 'create'|'edit'|'delete'|'progress'
  const [selected, setSelected]   = useState(null);
  const [newProgress, setNewProg] = useState('');
  const [filter, setFilter]       = useState('All');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/expenses');
      setExpenses(res.data.expenses);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    if (isAdmin) {
      api.get('/users/members').then(r => setAllUsers(r.data.members)).catch(() => {});
    }
  }, [load, isAdmin]);

  const openCreate = () => setModal('create');
  const openEdit   = (e) => { setSelected(e); setModal('edit'); };
  const openDelete = (e) => { setSelected(e); setModal('delete'); };
  const openProg   = (e) => { setSelected(e); setNewProg(String(e.progress)); setModal('progress'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  /* ── Create ── */
  const handleCreate = async (form) => {
    setSaving(true);
    try {
      const res = await api.post('/expenses', form);
      setExpenses(prev => [res.data.expense, ...prev]);
      toast.success('Expense created and user notified!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create expense');
    } finally { setSaving(false); }
  };

  /* ── Edit ── */
  const handleEdit = async (form) => {
    setSaving(true);
    try {
      const res = await api.put(`/expenses/${selected._id}`, form);
      setExpenses(prev => prev.map(e => e._id === selected._id ? res.data.expense : e));
      toast.success('Expense updated!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update expense');
    } finally { setSaving(false); }
  };

  /* ── Delete ── */
  const handleDelete = async () => {
    setSaving(true);
    try {
      await api.delete(`/expenses/${selected._id}`);
      setExpenses(prev => prev.filter(e => e._id !== selected._id));
      toast.warning('Expense deleted');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally { setSaving(false); }
  };

  /* ── Update Progress ── */
  const handleProgressSave = async () => {
    const val = parseInt(newProgress);
    if (isNaN(val) || val < 0 || val > 100) { toast.error('Progress must be 0–100'); return; }
    setSaving(true);
    try {
      const res = await api.patch(`/expenses/${selected._id}/progress`, { progress: val });
      setExpenses(prev => prev.map(e => e._id === selected._id ? res.data.expense : e));
      toast.success('Progress updated!');
      closeModal();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const STATUS_FILTERS = ['All', 'Pending', 'Assigned', 'In Progress', 'Completed'];
  const filtered = filter === 'All' ? expenses : expenses.filter(e => e.status === filter);

  if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading expenses…</span></div>;

  return (
    <div className="fade-in">
      <div className="card">
        {/* Header */}
        <div className="card-title">
          <div className="card-title-left">
            <span>{isAdmin ? 'All Expenses' : 'My Expenses'}</span>
            <span className="tag tag-purple">{filtered.length}</span>
          </div>
          <div className="flex-center gap-8">
            {/* Filter pills */}
            <div className="flex-center gap-6">
              {STATUS_FILTERS.map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`btn btn-xs ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {f}
                </button>
              ))}
            </div>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={openCreate}>+ New Expense</button>
            )}
          </div>
        </div>

        {/* Table */}
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💸</div>
            <div className="empty-title">No expenses {filter !== 'All' ? `with status "${filter}"` : 'yet'}</div>
            <div className="empty-sub">{isAdmin ? 'Create one with the button above' : 'Your leader will assign expenses soon'}</div>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Expense</th>
                  <th>Amount</th>
                  {isAdmin && <th>Assigned To</th>}
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e._id}>
                    <td>
                      <div className="td-main">{e.title}</div>
                      <div className="td-sub">{e.category} · {e.description?.slice(0, 50)}{e.description?.length > 50 ? '…' : ''}</div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent2)' }}>{formatCurrency(e.amount)}</td>
                    {isAdmin && (
                      <td>
                        <div className="flex-center gap-8">
                          <Avatar name={e.assignedTo?.name} seed={e.assignedTo?._id} size="sm" />
                          <span style={{ fontSize: 13 }}>{e.assignedTo?.name}</span>
                        </div>
                      </td>
                    )}
                    <td className="text-muted" style={{ fontSize: 12 }}>{formatDate(e.dueDate)}</td>
                    <td><span className={`badge ${statusBadgeClass(e.status)}`}>{e.status}</span></td>
                    <td style={{ minWidth: 150 }}><ProgressBar value={e.progress} /></td>
                    <td>
                      <div className="flex-center gap-6">
                        {/* Member updates progress */}
                        {!isAdmin && e.status !== 'Completed' && (
                          <button className="btn btn-ghost btn-xs" onClick={() => openProg(e)}>Update %</button>
                        )}
                        {!isAdmin && e.status === 'Completed' && (
                          <span style={{ fontSize: 12, color: 'var(--green)' }}>✓ Done</span>
                        )}
                        {/* Admin edit/delete */}
                        {isAdmin && (
                          <>
                            <button className="btn btn-ghost btn-xs" onClick={() => openEdit(e)}>✎ Edit</button>
                            <button className="btn btn-danger btn-xs" onClick={() => openDelete(e)}>✕</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {modal === 'create' && (
        <Modal title="💸 Create New Expense" onClose={closeModal} size="modal-lg">
          <ExpenseForm onSubmit={handleCreate} onClose={closeModal} loading={saving} allUsers={allUsers} />
        </Modal>
      )}

      {/* Edit Modal */}
      {modal === 'edit' && selected && (
        <Modal title="✎ Edit Expense" onClose={closeModal} size="modal-lg">
          <ExpenseForm initial={selected} onSubmit={handleEdit} onClose={closeModal} loading={saving} allUsers={allUsers} />
        </Modal>
      )}

      {/* Delete Confirm */}
      {modal === 'delete' && selected && (
        <Modal title="🗑 Delete Expense" onClose={closeModal} size="modal-sm">
          <div className="confirm-box">
            Delete <strong>"{selected.title}"</strong>? This cannot be undone.
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-danger" onClick={handleDelete} disabled={saving}>
              {saving ? 'Deleting…' : 'Delete Expense'}
            </button>
          </div>
        </Modal>
      )}

      {/* Update Progress Modal */}
      {modal === 'progress' && selected && (
        <Modal title="🔄 Update Progress" onClose={closeModal} size="modal-sm">
          <div className="form-group">
            <label className="form-label">{selected.title}</label>
            <ProgressBar value={parseInt(newProgress) || 0} height={8} />
          </div>
          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label">New Progress (0 – 100)</label>
            <input
              className="form-control"
              type="number"
              min="0" max="100"
              value={newProgress}
              onChange={(e) => setNewProg(e.target.value)}
              autoFocus
            />
            <div className="form-hint">Setting to 100 will mark the expense as Completed.</div>
          </div>
          <div className="modal-actions">
            <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
            <button className="btn btn-success" onClick={handleProgressSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Progress'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ExpensesPage;
