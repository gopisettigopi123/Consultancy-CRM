import { createContext, useCallback, useContext, useState } from 'react';
import DeleteConfirmationModal from '../components/ui/DeleteConfirmationModal';
import { useNotifications } from './NotificationContext';

const DeleteConfirmationContext = createContext(null);

const getErrorMessage = (error) =>
  error.response?.data?.error || error.message || 'The record could not be deleted.';

export const DeleteConfirmationProvider = ({ children }) => {
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { notify } = useNotifications();

  const requestDelete = useCallback((request) => {
    if (isLoading || pendingDelete) {
      notify('Complete or cancel the current deletion first.', 'warning');
      return;
    }
    setPendingDelete(request);
  }, [isLoading, notify, pendingDelete]);

  const closeModal = useCallback(() => {
    if (!isLoading) setPendingDelete(null);
  }, [isLoading]);

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete || isLoading) return;
    setIsLoading(true);
    try {
      await pendingDelete.onConfirm(pendingDelete.item);
      notify(
        pendingDelete.successMessage ||
          `${pendingDelete.itemType || 'Record'}${pendingDelete.itemName ? ` "${pendingDelete.itemName}"` : ''} deleted.`,
        'success',
      );
      setPendingDelete(null);
    } catch (error) {
      notify(getErrorMessage(error), 'error');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, notify, pendingDelete]);

  return (
    <DeleteConfirmationContext.Provider value={{ requestDelete }}>
      {children}
      <DeleteConfirmationModal
        isOpen={Boolean(pendingDelete)}
        onClose={closeModal}
        onConfirm={confirmDelete}
        title={pendingDelete?.title || `Delete ${pendingDelete?.itemType || 'record'}?`}
        message={pendingDelete?.message || 'This action cannot be undone.'}
        itemName={pendingDelete?.itemName}
        itemType={pendingDelete?.itemType}
        isLoading={isLoading}
      />
    </DeleteConfirmationContext.Provider>
  );
};

export const useDeleteConfirmation = () => {
  const context = useContext(DeleteConfirmationContext);
  if (!context) throw new Error('useDeleteConfirmation must be used within DeleteConfirmationProvider');
  return context;
};
