import React, { useEffect, useId } from 'react';

const Modal = ({
  show,
  title,
  onClose,
  children,
  size = 'lg',
  dialogRole = 'dialog',
  ariaDescribedBy,
}) => {
  const titleId = useId();

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (show) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1055 }} onClick={onClose}>
      <div
        className={`modal-dialog modal-${size} modal-dialog-centered`}
        role={dialogRole}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={ariaDescribedBy}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content border-0 shadow-lg" style={{ background: 'var(--bg-card)' }}>
          <div className="modal-header border-bottom border-secondary-subtle">
            <h5 id={titleId} className="modal-title fw-bold">{title}</h5>
            <button type="button" className="btn-close" aria-label="Close dialog" onClick={onClose} style={{ filter: 'var(--icon-filter)' }}></button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export const ModalBody = ({ children }) => <div className="modal-body">{children}</div>;
export const ModalFooter = ({ children }) => <div className="modal-footer d-flex justify-content-end gap-2">{children}</div>;

export default Modal;
