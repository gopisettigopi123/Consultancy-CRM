import { useEffect, useRef } from 'react';
import { MdDeleteOutline } from 'react-icons/md';
import Modal, { ModalBody, ModalFooter } from './Modal';

const DeleteConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm deletion',
  message = 'This action cannot be undone.',
  itemName,
  itemType,
  isLoading = false,
}) => {
  const cancelButtonRef = useRef(null);
  const descriptionId = 'delete-confirmation-description';

  useEffect(() => {
    if (isOpen) cancelButtonRef.current?.focus();
  }, [isOpen]);

  return (
    <Modal
      show={isOpen}
      title={title}
      onClose={onClose}
      size="md"
      dialogRole="alertdialog"
      ariaDescribedBy={descriptionId}
    >
      <ModalBody>
        <div className="d-flex align-items-start gap-3">
          <span className="text-danger mt-1" aria-hidden="true"><MdDeleteOutline size={24} /></span>
          <div>
            {itemName && (
              <p className="mb-2 fw-semibold" style={{ color: 'var(--text-primary)' }}>
                {itemType ? `${itemType}: ` : ''}{itemName}
              </p>
            )}
            <p id={descriptionId} className="mb-0 text-muted-crm">{message}</p>
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button
          ref={cancelButtonRef}
          type="button"
          className="btn btn-outline-secondary"
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger d-inline-flex align-items-center gap-2"
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading && <span className="spinner-border spinner-border-sm" aria-hidden="true" />}
          {isLoading ? 'Deleting…' : 'Delete'}
        </button>
      </ModalFooter>
    </Modal>
  );
};

export default DeleteConfirmationModal;
