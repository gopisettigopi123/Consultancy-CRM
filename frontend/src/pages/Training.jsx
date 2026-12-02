import { useMemo, useState } from 'react';
import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import TrainingRecordModal from '../modules/Training/components/TrainingRecordModal';
import useTraining from '../modules/Training/hooks/useTraining';
import InlineEditField from '../components/ui/InlineEditField';
import InlineEditActions from '../components/ui/InlineEditActions';
import { useAuth } from '../context/AuthContext';
import { hasAccess } from '../utils/accessControl';

const booleanBadge = (value) => value
  ? <Badge status="Selected" label="Yes" style={{ padding: '3px 8px', fontSize: '0.65rem' }} />
  : <Badge status="Rejected" label="No" style={{ padding: '3px 8px', fontSize: '0.65rem' }} />;

const Training = () => {
  const { user } = useAuth();
  const canEditInline = hasAccess(user, { permissions: ['manage_training'] });
  const [page, setPage] = useState(1);
  const pages = 1;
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
  } = useTraining();

  const textField = (record, field, label) => editingId === record._id
    ? <InlineEditField label={label} value={draft[field]} onChange={(value) => setField(field, value)} />
    : record[field] || '—';

  const dateField = (record, field, label) => editingId === record._id
    ? <InlineEditField label={label} type="date" value={draft[field]?.slice(0, 10) || ''} onChange={(value) => setField(field, value)} />
    : <span className="status-badge badge-mock">{record[field] ? moment(record[field]).format('DD MMM YY') : '—'}</span>;

  const booleanField = (record, field, label) => editingId === record._id
    ? <InlineEditField label={label} type="checkbox" value={draft[field]} onChange={(value) => setField(field, value)} />
    : booleanBadge(record[field]);

  const columns = useMemo(() => [
    { header: 'Candidate Name', render: (record) => <div style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</div> },
    { header: 'Mobile', render: (record) => record.candidate?.phoneNumber || '—' },
    { header: 'Batch Name', render: (record) => textField(record, 'batchName', 'Batch name') },
    { header: '1st Session', render: (record) => dateField(record, 'firstSession', 'First session date') },
    { header: '2nd Session', render: (record) => dateField(record, 'secondSession', 'Second session date') },
    { header: 'Mock Given', render: (record) => booleanField(record, 'mockGiven', 'Mock given') },
    { header: 'Call Training', render: (record) => booleanField(record, 'movedToCallTraining', 'Moved to call training') },
    { header: 'Final Mock', render: (record) => booleanField(record, 'finalMock', 'Final mock') },
    { header: 'Marks', render: (record) => textField(record, 'marks', 'Marks') },
    { header: 'Notes', render: (record) => editingId === record._id ? textField(record, 'notes', 'Notes') : <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{record.notes?.substring(0, 25)}{record.notes?.length > 25 ? '...' : ''}</span> },
    {
      header: 'Actions',
      render: (record) => (
        <div className="d-flex gap-1 align-items-center">
          {editingId === record._id
            ? <InlineEditActions onSave={saveEditing} onCancel={cancelEditing} isSaving={inlineSaving} />
            : <Button variant="icon" onClick={() => openEdit(record)} icon={<MdEdit size={15} />} />}
        </div>
      ),
    },
  ], [openEdit, editingId, draft, setField, saveEditing, cancelEditing, inlineSaving]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h5>Training Pipeline</h5>
          <p>{loading ? 'Crunching data...' : `${records.length} active training record${records.length !== 1 ? 's' : ''}`}</p>
        </div>
        <Button onClick={openAdd} variant="primary" icon={<MdAdd />} label="Add Training Record" />
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div>
        ) : (
          <Table
            columns={columns}
            data={records}
            page={page}
            pages={pages}
            setPage={setPage}
            onRowDoubleClick={canEditInline ? (event, record) => startEditing(record, event) : undefined}
          />
        )}
      </div>

      <TrainingRecordModal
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

export default Training;
