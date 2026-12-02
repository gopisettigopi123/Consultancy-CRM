import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import MockRecordModal from '../modules/Mocks/components/MockRecordModal';
import useMocks from '../modules/Mocks/hooks/useMocks';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';

const Mocks = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_mocks'] });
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
  } = useMocks();

  return (
    <div>
      <div className="page-header">
        <div><h5>Mock Interviews</h5><p>Track technical and final mock results</p></div>
        <button className="btn-primary-crm" onClick={openAdd}><MdAdd /> Add Mock</button>
      </div>

      <div className="crm-card">
        {loading ? <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div> : (
          <div className="table-responsive">
            <table className="crm-table">
              <thead><tr>
                <th>Candidate</th><th>Type</th><th>Score</th>
                <th>Date</th><th>Status</th><th>Feedback</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4" style={{ color: 'var(--text-secondary)' }}>No records found</td></tr>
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
                    <td>
                      {editingId === record._id
                        ? <InlineEditField label="Mock type" type="select" value={draft.mockType} options={[{ value: 'Technical', label: 'Technical' }, { value: 'Final', label: 'Final' }]} onChange={(value) => setField('mockType', value)} />
                        : <span className="status-badge badge-mock">{record.mockType}</span>}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {editingId === record._id
                        ? <InlineEditField label="Score" type="number" min={0} max={10} value={draft.score} onChange={(value) => setField('score', value)} />
                        : <>{record.score ?? '—'}<span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>/10</span></>}
                    </td>
                    <td>
                      {editingId === record._id
                        ? <InlineEditField label="Interview date" type="date" value={draft.date?.slice(0, 10) || ''} onChange={(value) => setField('date', value)} />
                        : record.date ? moment(record.date).format('DD MMM YYYY') : '—'}
                    </td>
                    <td>
                      {editingId === record._id
                        ? <InlineEditField label="Status" type="select" value={draft.status} options={[{ value: 'Pass', label: 'Pass' }, { value: 'Fail', label: 'Fail' }]} onChange={(value) => setField('status', value)} />
                        : <span className={`status-badge ${record.status === 'Pass' ? 'badge-selected' : 'badge-rejected'}`}>{record.status}</span>}
                    </td>
                    <td style={{ maxWidth: 200, color: 'var(--text-secondary)' }}>
                      {editingId === record._id
                        ? <InlineEditField label="Feedback" type="textarea" value={draft.feedback} onChange={(value) => setField('feedback', value)} />
                        : <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{record.feedback}</span>}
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

      <MockRecordModal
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

export default Mocks;
