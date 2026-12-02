import { MdAdd, MdEdit } from 'react-icons/md';
import moment from 'moment';
import SubmissionFormModal from '../modules/Submissions/components/SubmissionFormModal';
import useSubmissions from '../modules/Submissions/hooks/useSubmissions';
import { getSubmissionStatusClass, SUBMISSION_STATUS_OPTIONS } from '../modules/Submissions/constants';

const Submissions = () => {
  const {
    records,
    candidates,
    vendors,
    total,
    page,
    pages,
    setPage,
    filterStatus,
    setFilterStatus,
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
  } = useSubmissions();

  return (
    <div>
      <div className="page-header">
        <div><h5>Submissions</h5><p>{total} total vendor submissions</p></div>
        <button className="btn-primary-crm" onClick={openAdd}><MdAdd /> Add Submission</button>
      </div>

      <div className="crm-card mb-3">
        <select
          className="form-select form-select-sm"
          style={{ width: 200, background: 'var(--bg-dark)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
          value={filterStatus}
          onChange={(event) => { setFilterStatus(event.target.value); setPage(1); }}
        >
          <option value="">All Statuses</option>
          {SUBMISSION_STATUS_OPTIONS.map((status) => <option key={status}>{status}</option>)}
        </select>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-5"><div className="spinner-border" style={{ color: 'var(--primary)' }} /></div>
        ) : (
          <div className="table-responsive">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Candidate</th><th>Vendor</th><th>Client</th>
                  <th>Date</th><th>Rate</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-4" style={{ color: 'var(--text-secondary)' }}>No submissions found</td></tr>
                ) : records.map((record) => (
                  <tr key={record._id}>
                    <td style={{ fontWeight: 600 }}>{record.candidate?.fullName || '—'}</td>
                    <td>
                      <div>{record.vendor?.vendorName || '—'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{record.vendor?.companyName}</div>
                    </td>
                    <td>{record.clientName}</td>
                    <td>{record.submissionDate ? moment(record.submissionDate).format('DD MMM YYYY') : '—'}</td>
                    <td>{record.rate ? `$${record.rate}/hr` : '—'}</td>
                    <td><span className={`status-badge ${getSubmissionStatusClass(record.status)}`}>{record.status}</span></td>
                    <td><button className="btn-icon" onClick={() => openEdit(record)}><MdEdit size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pages > 1 && (
          <div className="d-flex justify-content-center mt-3">
            <nav>
              <ul className="pagination crm-pagination mb-0">
                {Array.from({ length: pages }, (_, index) => index + 1).map((pageNumber) => (
                  <li key={pageNumber} className={`page-item ${pageNumber === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(pageNumber)}>{pageNumber}</button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </div>

      <SubmissionFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        editing={editing}
        form={form}
        setForm={setForm}
        candidates={candidates}
        vendors={vendors}
        saving={saving}
        onSubmit={handleSave}
      />
    </div>
  );
};

export default Submissions;
