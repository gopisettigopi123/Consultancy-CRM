import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import MockRecordModal from '../modules/Mocks/components/MockRecordModal';
import useMocks from '../modules/Mocks/hooks/useMocks';

const Mocks = () => {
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
                  <tr key={record._id}>
                    <td style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</td>
                    <td><span className="status-badge badge-mock">{record.mockType}</span></td>
                    <td style={{ fontWeight: 600 }}>{record.score ?? '—'}<span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>/10</span></td>
                    <td>{record.date ? moment(record.date).format('DD MMM YYYY') : '—'}</td>
                    <td><span className={`status-badge ${record.status === 'Pass' ? 'badge-selected' : 'badge-rejected'}`}>{record.status}</span></td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>{record.feedback}</td>
                    <td><button className="btn-icon" onClick={() => openEdit(record)}><MdEdit size={15} /></button></td>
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
