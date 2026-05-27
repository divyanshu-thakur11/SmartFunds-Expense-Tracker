import React from 'react';
import { progressColor } from '../utils/helpers';

const ProgressBar = ({ value = 0, height = 5 }) => (
  <div className="progress-wrap">
    <div className="progress-bar" style={{ height }}>
      <div
        className="progress-fill"
        style={{ width: `${value}%`, background: progressColor(value) }}
      />
    </div>
    <span className="progress-text">{value}%</span>
  </div>
);

export default ProgressBar;
