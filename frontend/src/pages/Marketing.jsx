import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import MarketingRecordModal from '../modules/Marketing/components/MarketingRecordModal';
import useMarketing from '../modules/Marketing/hooks/useMarketing';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';

const Marketing = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_marketing'] });
  const {
    records,
    candidates,
    loading,
    showModal,
    setShowModal,
    editing,
    form,
    setForm,
    saving,
    openAdd,
    openEdit,
    handleSave,
    editingId,
    draft,
    isSaving: inlineSaving,
    startEditing,
    setField,
    cancelEditing,
    saveEditing,
  } = useMarketing();

  const renderField = (record, field, label, options = {}) => (
    editingId === record._id
      ? <InlineEditField label={label} value={draft[field]} onChange={(value) => setField(field, value)} {...options} />
      : null
  );

  return (
    <div>
      <div className="page-header">
        <div><h5>Marketing</h5><p>Manage candidates in marketing pipeline</p></div>
        <button className="btn-primary-crm" onClick={openAdd}><MdAdd /> Add Marketing Record</button>
      </div>

      <div className="crm-card">
        {loading ? <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div> : (
          <div className="table-responsive">
            <table className="crm-table">
              <thead><tr>
                <th>Candidate</th><th>Marketing Email</th>
                <th>Start Date</th><th>Submissions</th><th>Notes</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-4" style={{ color: 'var(--text-secondary)' }}>No records found</td></tr>
                ) : records.map((record) => (
                  <tr
                    key={record._id}
                    onDoubleClick={canEditInline ? (event) => startEditing(record, event) : undefined}
                    onKeyDown={canEditInline ? (event) => {
                      if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('button, a, input, select, textarea')) {
                        event.preventDefault();
                        startEditing(record, event);
                      }
                    } : undefined}
                    tabIndex={canEditInline ? 0 : undefined}
                    aria-label={canEditInline ? 'Double-click or press Enter to edit row' : undefined}
                  >
                    <td style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {editingId === record._id
                        ? renderField(record, 'marketingEmailId', 'Marketing email', { type: 'email' })
                        : record.marketingEmailId}
                    </td>
                    <td>
                      {editingId === record._id
                        ? renderField(record, 'marketingStartDate', 'Marketing start date', { type: 'date', value: draft.marketingStartDate?.slice(0, 10) || '' })
                        : record.marketingStartDate ? moment(record.marketingStartDate).format('DD MMM YYYY') : '—'}
                    </td>
                    <td>
                      {editingId === record._id
                        ? renderField(record, 'vendorSubmissionCount', 'Vendor submission count', { type: 'number', min: 0, step: 1 })
                        : <span className="status-badge badge-submitted">{record.vendorSubmissionCount} submissions</span>}
                    </td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                      {editingId === record._id
                        ? renderField(record, 'notes', 'Notes', { type: 'textarea', rows: 1 })
                        : record.notes || '—'}
                    </td>
                    <td>
                      {editingId === record._id
                        ? <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
                        : <button className="btn-icon" onClick={() => openEdit(record)}><MdEdit size={15} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <MarketingRecordModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        candidates={candidates}
        saving={saving}
        onSave={handleSave}
      />
    </div>
  );
};

export default Marketing;
