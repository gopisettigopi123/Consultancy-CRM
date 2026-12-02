import { useMemo, useState } from 'react';
import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import TrainingRecordModal from '../modules/Training/components/TrainingRecordModal';
import useTraining from '../modules/Training/hooks/useTraining';

const booleanBadge = (value) => value
  ? <Badge status="Selected" label="Yes" style={{ padding: '3px 8px', fontSize: '0.65rem' }} />
  : <Badge status="Rejected" label="No" style={{ padding: '3px 8px', fontSize: '0.65rem' }} />;

const Training = () => {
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
  } = useTraining();

  const columns = useMemo(() => [
    { header: 'Candidate Name', render: (record) => <div style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</div> },
    { header: 'Mobile', render: (record) => record.candidate?.phoneNumber || '—' },
    { header: 'Batch Name', accessor: 'batchName' },
    { header: '1st Session', render: (record) => <span className="status-badge badge-mock">{record.firstSession ? moment(record.firstSession).format('DD MMM YY') : '—'}</span> },
    { header: '2nd Session', render: (record) => <span className="status-badge badge-mock">{record.secondSession ? moment(record.secondSession).format('DD MMM YY') : '—'}</span> },
    { header: 'Mock Given', render: (record) => booleanBadge(record.mockGiven) },
    { header: 'Call Training', render: (record) => booleanBadge(record.movedToCallTraining) },
    { header: 'Final Mock', render: (record) => booleanBadge(record.finalMock) },
    { header: 'Marks', accessor: 'marks' },
    { header: 'Notes', render: (record) => <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{record.notes?.substring(0, 25)}{record.notes?.length > 25 ? '...' : ''}</span> },
    {
      header: 'Actions',
      render: (record) => (
        <div className="d-flex gap-1 align-items-center">
          <Button variant="icon" onClick={() => openEdit(record)} icon={<MdEdit size={15} />} />
        </div>
      ),
    },
  ], [openEdit]);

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
          <Table columns={columns} data={records} page={page} pages={pages} setPage={setPage} />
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
