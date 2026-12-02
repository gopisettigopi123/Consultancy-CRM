import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNotifications } from '../context/NotificationContext';

const INTERACTIVE_TARGETS = [
  'button',
  'a',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[role="button"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '.dropdown-menu',
  '[data-no-inline-edit]',
  '[contenteditable="true"]',
].join(',');

const getErrorMessage = (error) =>
  error.response?.data?.error || error.message || 'The record could not be saved.';

const useInlineEdit = ({ update, updateLocal, validate, itemType }) => {
  const [original, setOriginal] = useState(null);
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { notify } = useNotifications();

  const isDirty = useMemo(() => {
    if (!original || !draft) return false;
    return Object.keys(draft).some((key) => draft[key] !== original[key]);
  }, [draft, original]);

  const cancelEditing = useCallback(() => {
    if (isSaving) return;
    setOriginal(null);
    setDraft(null);
  }, [isSaving]);

  const startEditing = useCallback((record, event) => {
    if (event?.target?.closest?.(INTERACTIVE_TARGETS)) return;
    if (isSaving) return;

    if (original && original._id !== record._id && isDirty) {
      notify('You have unsaved changes. Save or cancel them before editing another row.', 'warning');
      return;
    }

    setOriginal(record);
    setDraft({ ...record });
  }, [isDirty, isSaving, notify, original]);

  const setField = useCallback((field, value) => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
  }, []);

  const saveEditing = useCallback(async () => {
    if (!original || !draft || isSaving) return;
    const validationMessage = validate?.(draft);
    if (validationMessage) {
      notify(validationMessage, 'error');
      return;
    }

    setIsSaving(true);
    try {
      const response = await update(original._id, draft);
      const updatedRecord = response.data?.data || response.data || draft;
      updateLocal(original._id, { ...draft, ...updatedRecord });
      notify('Changes saved', 'success', `${itemType || 'Record'} details were updated.`);
      setOriginal(null);
      setDraft(null);
    } catch (error) {
      notify(getErrorMessage(error), 'error');
    } finally {
      setIsSaving(false);
    }
  }, [draft, isSaving, itemType, notify, original, update, updateLocal, validate]);

  useEffect(() => {
    if (!original || isSaving) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancelEditing();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cancelEditing, isSaving, original]);

  return {
    editingId: original?._id || null,
    draft,
    isSaving,
    isDirty,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  };
};

export default useInlineEdit;
