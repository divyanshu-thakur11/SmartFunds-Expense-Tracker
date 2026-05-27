import React from 'react';

const StatCard = ({ label, icon, value, sub, iconBg, valueClass = '' }) => (
  <div className="stat-card">
    <div className="stat-header">
      <span className="stat-label">{label}</span>
      <div className="stat-icon" style={{ background: iconBg }}>{icon}</div>
    </div>
    <div className={`stat-value ${valueClass}`}>{value}</div>
    <div className="stat-sub">{sub}</div>
  </div>
);

export default StatCard;
