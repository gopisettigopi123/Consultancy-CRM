import moment from 'moment';
import { MdAdd, MdEdit } from 'react-icons/md';
import MarketingRecordModal from '../modules/Marketing/components/MarketingRecordModal';
import useMarketing from '../modules/Marketing/hooks/useMarketing';

const Marketing = () => {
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
  } = useMarketing();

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
                  <tr key={record._id}>
                    <td style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{record.marketingEmailId}</td>
                    <td>{record.marketingStartDate ? moment(record.marketingStartDate).format('DD MMM YYYY') : '—'}</td>
                    <td><span className="status-badge badge-submitted">{record.vendorSubmissionCount} submissions</span></td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                      {record.notes || '—'}
                    </td>
                    <td><button className="btn-icon" onClick={() => openEdit(record)}><MdEdit size={15} /></button></td>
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
