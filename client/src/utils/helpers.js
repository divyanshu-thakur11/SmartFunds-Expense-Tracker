// Format number as Indian Rupees
export const formatCurrency = (amount) =>
  '₹' + Number(amount).toLocaleString('en-IN');

// Get initials from a name
export const getInitials = (name = '') =>
  name.trim().split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2);

// Avatar colour class based on any integer id
export const avatarColor = (seed) => {
  const index = typeof seed === 'string'
    ? seed.charCodeAt(0) % 5
    : Number(seed) % 5;
  return `avatar-${index}`;
};

// Progress bar colour
export const progressColor = (p) => {
  if (p === 100) return '#22d3a0';
  if (p >= 60)   return '#60a5fa';
  if (p >= 30)   return '#f59e0b';
  return '#f87171';
};

// Badge CSS class from expense status string
export const statusBadgeClass = (status) => {
  const map = {
    'Completed':   'badge-completed',
    'In Progress': 'badge-progress',
    'Pending':     'badge-pending',
    'Assigned':    'badge-assigned',
  };
  return map[status] || 'badge-pending';
};

// Relative time string (e.g. "2 hours ago")
export const timeAgo = (dateStr) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  < 7)  return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

// Format date string for display
export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

// Password strength (0–3)
export const passwordStrength = (pw) => {
  if (!pw || pw.length < 6) return 0;
  if (pw.length < 10) return 1;
  const strong = /[A-Z]/.test(pw) && /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw);
  return strong ? 3 : 2;
};

export const pwStrengthColor = (s) =>
  ['#f87171', '#f59e0b', '#60a5fa', '#22d3a0'][s] ?? '#f87171';

export const pwStrengthLabel = (s) =>
  ['Too short', 'Weak', 'Fair', 'Strong'][s] ?? '';
