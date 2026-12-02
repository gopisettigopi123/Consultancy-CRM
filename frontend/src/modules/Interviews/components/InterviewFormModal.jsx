import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';
import { INTERVIEW_ROUND_OPTIONS, INTERVIEW_TIMEZONE_OPTIONS } from '../constants';

const InterviewFormModal = ({
  show,
  onClose,
  candidates,
  form,
  setForm,
  onCandidateSelect,
  error,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title="Schedule Interview" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Select Candidate</label>
            <select className="form-select" value={form.candidate} onChange={(event) => onCandidateSelect(event.target.value)}>
              <option value="">-- Optional: Select --</option>
              {candidates.map((candidate) => (
                <option key={candidate._id} value={candidate._id}>{candidate.fullName} ({candidate.technology})</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Candidate Name *</label>
            <input className="form-control" value={form.candidateName} onChange={(event) => setForm({ ...form, candidateName: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Client Name *</label>
            <input className="form-control" value={form.clientName} onChange={(event) => setForm({ ...form, clientName: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Round</label>
            <select className="form-select" value={form.round} onChange={(event) => setForm({ ...form, round: event.target.value })}>
              {INTERVIEW_ROUND_OPTIONS.map((round) => <option key={round} value={round}>{round}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Date &amp; Time *</label>
            <input type="datetime-local" className="form-control" value={form.interviewDate} onChange={(event) => setForm({ ...form, interviewDate: event.target.value })} required />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Timezone</label>
            <select className="form-select" value={form.timezone} onChange={(event) => setForm({ ...form, timezone: event.target.value })}>
              {INTERVIEW_TIMEZONE_OPTIONS.map((timezone) => (
                <option key={timezone.value} value={timezone.value}>{timezone.label}</option>
              ))}
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Meeting Link</label>
            <input className="form-control" placeholder="https://meet.google.com/..." value={form.meetingLink} onChange={(event) => setForm({ ...form, meetingLink: event.target.value })} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Interviewer</label>
            <input className="form-control" placeholder="Interviewer Name" value={form.interviewer} onChange={(event) => setForm({ ...form, interviewer: event.target.value })} />
          </div>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Scheduling...' : 'Schedule Interview'}
        </button>
      </ModalFooter>
    </form>
  </Modal>
);

export default InterviewFormModal;
