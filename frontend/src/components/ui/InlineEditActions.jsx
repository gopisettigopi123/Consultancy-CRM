const InlineEditActions = ({ onSave, onCancel, isSaving }) => (
  <div className="d-flex align-items-center gap-1">
    <button
      type="button"
      className="btn btn-sm btn-primary"
      onClick={onSave}
      disabled={isSaving}
      aria-label="Save row changes"
    >
      {isSaving ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : 'Save'}
    </button>
    <button
      type="button"
      className="btn btn-sm btn-outline-secondary"
      onClick={onCancel}
      disabled={isSaving}
      aria-label="Cancel row editing"
    >
      Cancel
    </button>
  </div>
);

export default InlineEditActions;
