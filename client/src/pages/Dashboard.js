import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import ProgressBar from '../components/ProgressBar';
import Avatar from '../components/Avatar';
import { formatCurrency, statusBadgeClass, formatDate, progressColor } from '../utils/helpers';

const Dashboard = () => {
  const { isAdmin } = useAuth();
  const navigate    = useNavigate();

  const [stats,    setStats]    = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [statsRes, expRes] = await Promise.all([
          api.get('/expenses/stats'),
          api.get('/expenses'),
        ]);
        setStats(statsRes.data.stats);
        setExpenses(expRes.data.expenses.slice(0, 5));
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return <div className="loading-wrap"><div className="spinner" /><span>Loading dashboard…</span></div>;
  }

  const s = stats || {};
  const barMax = Math.max(...expenses.map(e => e.amount), 1);

  return (
    <div className="fade-in">
      {/* Stats */}
      <div className="stats-grid">
        <StatCard label="Total Expenses"  icon="💼" value={s.total      ?? 0} sub={`${formatCurrency(s.totalAmount ?? 0)} total value`}     iconBg="rgba(108,99,255,.15)" valueClass="text-accent"  />
        <StatCard label="Completed"       icon="✅" value={s.completed  ?? 0} sub={`${formatCurrency(s.completedAmount ?? 0)} resolved`}      iconBg="rgba(34,211,160,.13)" valueClass="text-green"   />
        <StatCard label="In Progress"     icon="🔄" value={s.inProgress ?? 0} sub="Actively tracked"                                          iconBg="rgba(96,165,250,.13)" valueClass="text-blue"    />
        <StatCard label="Pending"         icon="⏳" value={s.pending    ?? 0} sub={`Avg progress: ${s.avgProgress ?? 0}%`}                    iconBg="rgba(245,158,11,.13)" valueClass="text-amber"   />
      </div>

      <div className="grid-2">
        {/* Recent Expenses Table */}
        <div className="card">
          <div className="card-title">
            <div className="card-title-left">Recent Expenses</div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/expenses')}>View all</button>
          </div>

          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💸</div>
              <div className="empty-title">No expenses yet</div>
              <div className="empty-sub">{isAdmin ? 'Create your first expense →' : 'Your leader will assign expenses soon'}</div>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e._id}>
                      <td>
                        <div className="td-main" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {e.title}
                        </div>
                        {isAdmin && (
                          <div className="td-sub flex-center gap-6" style={{ marginTop: 3 }}>
                            <Avatar name={e.assignedTo?.name} seed={e.assignedTo?._id} size="sm" />
                            {e.assignedTo?.name}
                          </div>
                        )}
                      </td>
                      <td className="text-muted">{formatCurrency(e.amount)}</td>
                      <td><span className={`badge ${statusBadgeClass(e.status)}`}>{e.status}</span></td>
                      <td><ProgressBar value={e.progress} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Breakdown + Mini Chart */}
        <div className="card">
          <div className="card-title">Status Breakdown</div>

          {[
            ['Completed',   s.completed  ?? 0, s.total ?? 0, 'var(--green)'],
            ['In Progress', s.inProgress ?? 0, s.total ?? 0, 'var(--blue)'],
            ['Pending',     s.pending    ?? 0, s.total ?? 0, 'var(--amber)'],
          ].map(([label, count, total, color]) => (
            <div key={label} style={{ marginBottom: 14 }}>
              <div className="flex-between mb-4">
                <span style={{ fontSize: 13 }}>{label}</span>
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>{count} / {total}</span>
              </div>
              <div className="progress-bar" style={{ height: 7 }}>
                <div
                  className="progress-fill"
                  style={{ width: total > 0 ? `${Math.round(count / total * 100)}%` : '0%', background: color }}
                />
              </div>
            </div>
          ))}

          <div className="divider" />

          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Amount by Expense</div>
          <div className="bar-chart">
            {expenses.map((e) => (
              <div className="bar-col" key={e._id}>
                <div
                  className="bar-item"
                  style={{
                    height: `${Math.round((e.amount / barMax) * 88)}%`,
                    background: progressColor(e.progress),
                    opacity: 0.85,
                  }}
                  title={`${e.title}: ${formatCurrency(e.amount)}`}
                />
                <div className="bar-label">{e.title.slice(0, 6)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
