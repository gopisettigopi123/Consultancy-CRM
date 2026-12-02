import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import { useCompany } from '../context/CompanyContext';
import moment from 'moment';
import { MdEvent, MdAdd, MdDelete, MdVideoCall } from 'react-icons/md';
import InterviewFormModal from '../modules/Interviews/components/InterviewFormModal';
import useInterviewCalendar from '../modules/Interviews/hooks/useInterviewCalendar';
import { INTERVIEW_STATUS_OPTIONS } from '../modules/Interviews/constants';

const InterviewCalendar = () => {
  const { activeCompany } = useCompany();
  const {
    interviews,
    candidates,
    loading,
    filterStatus,
    setFilterStatus,
    showModal,
    setShowModal,
    form,
    setForm,
    saving,
    error,
    openAdd,
    handleCandidateSelect,
    handleSubmit,
    handleStatusChange,
    handleDelete,
  } = useInterviewCalendar(activeCompany);

  const columns = [
    {
      header: 'Date & Time',
      render: (interview) => (
        <div>
          <div className="fw-semibold">{moment(interview.interviewDate).format('MMM DD, YYYY')}</div>
          <small className="text-muted-crm">{moment(interview.interviewDate).format('hh:mm A')} ({interview.timezone})</small>
        </div>
      ),
    },
    { header: 'Candidate', render: (interview) => <span className="fw-bold">{interview.candidateName}</span> },
    { header: 'Client', accessor: 'clientName' },
    { header: 'Round', render: (interview) => <Badge status="mock" label={interview.round} /> },
    {
      header: 'Meeting',
      render: (interview) => (
        interview.meetingLink ? (
          <a href={interview.meetingLink} target="_blank" rel="noreferrer" className="d-inline-flex align-items-center gap-1 small">
            <MdVideoCall size={16} /> Join
          </a>
        ) : (
          <span className="text-muted-crm small">—</span>
        )
      ),
    },
    {
      header: 'Status',
      render: (interview) => (
        <select
          className="form-select form-select-sm"
          style={{ width: 130 }}
          value={interview.status}
          onChange={(event) => handleStatusChange(interview._id, event.target.value)}
        >
          {INTERVIEW_STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      ),
    },
    {
      header: 'Actions',
      render: (interview) => (
        <button className="btn-icon text-danger" title="Delete" onClick={() => handleDelete(interview._id)}>
          <MdDelete size={17} />
        </button>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <div className="mb-4 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h4 className="fw-bold mb-1 d-flex align-items-center gap-2">
            <MdEvent className="text-primary" /> Interview Calendar
          </h4>
          <p className="text-muted-crm mb-0">Schedule, track, and manage upcoming client &amp; technical interviews.</p>
        </div>
        <button className="btn btn-primary d-flex align-items-center gap-1" onClick={openAdd}>
          <MdAdd size={18} /> Schedule Interview
        </button>
      </div>

      <div className="crm-card mb-3">
        <select className="form-select form-select-sm" style={{ width: 200 }} value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}>
          <option value="">All Statuses</option>
          {INTERVIEW_STATUS_OPTIONS.map((status) => <option key={status} value={status}>{status}</option>)}
        </select>
      </div>

      <div className="crm-card">
        {loading ? (
          <div className="text-center py-4 text-muted-crm">Loading interviews...</div>
        ) : (
          <Table columns={columns} data={interviews} keyField="_id" />
        )}
      </div>

      <InterviewFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        candidates={candidates}
        form={form}
        setForm={setForm}
        onCandidateSelect={handleCandidateSelect}
        error={error}
        saving={saving}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default InterviewCalendar;
