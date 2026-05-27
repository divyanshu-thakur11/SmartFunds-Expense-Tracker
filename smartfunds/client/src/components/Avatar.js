import React from 'react';
import { getInitials, avatarColor } from '../utils/helpers';

const Avatar = ({ name = '', seed, size = 'md' }) => {
  const colorClass = avatarColor(seed ?? name);
  return (
    <div className={`avatar avatar-${size} ${colorClass}`}>
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
