import React, { useEffect } from 'react';

const Modal = ({ title, onClose, children, size = '' }) => {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className={`modal ${size}`} role="dialog" aria-modal="true">
        {title && <div className="modal-title">{title}</div>}
        {children}
      </div>
    </div>
  );
};

export default Modal;
