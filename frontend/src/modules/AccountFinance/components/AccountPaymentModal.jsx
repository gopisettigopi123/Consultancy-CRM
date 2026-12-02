import { MdAdd } from 'react-icons/md';
import Modal, { ModalBody, ModalFooter } from '../../../components/ui/Modal';

const AccountPaymentModal = ({
  show,
  onClose,
  candidates,
  form,
  onChange,
  formError,
  saving,
  onSubmit,
}) => (
  <Modal show={show} onClose={onClose} title="Add Financial Record" size="md">
    <form onSubmit={onSubmit}>
      <ModalBody>
        {formError && <div className="alert alert-danger py-2 small mb-3">{formError}</div>}
        <div className="mb-3">
          <label className="form-label">Candidate <span className="text-danger">*</span></label>
          <select name="candidate" className="form-select" value={form.candidate} onChange={onChange} required>
            <option value="">— Select Candidate —</option>
            {candidates.map((candidate) => <option key={candidate._id} value={candidate._id}>{candidate.fullName}</option>)}
          </select>
        </div>
        <div className="mb-3">
          <label className="form-label">Company <span className="text-danger">*</span></label>
          <input type="text" name="company" className="form-control" placeholder="e.g. TechCorp Inc." value={form.company} onChange={onChange} required />
        </div>
        <div className="row g-3 mb-3">
          <div className="col-6">
            <label className="form-label">Amount (₹) <span className="text-danger">*</span></label>
            <input type="number" name="amount" className="form-control" placeholder="e.g. 50000" min="0" value={form.amount} onChange={onChange} required />
          </div>
          <div className="col-6">
            <label className="form-label">Due Date <span className="text-danger">*</span></label>
            <input type="date" name="dueDate" className="form-control" value={form.dueDate} onChange={onChange} required />
          </div>
        </div>
        <div className="mb-3">
          <label className="form-label">Status</label>
          <select name="status" className="form-select" value={form.status} onChange={onChange}>
            <option value="Upcoming">Upcoming</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </ModalBody>
      <ModalFooter>
        <button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>Cancel</button>
        <button type="submit" className="btn-primary-crm d-flex align-items-center gap-2" disabled={saving}>
          {saving ? <span className="spinner-border spinner-border-sm" /> : <MdAdd size={16} />}
          {saving ? 'Saving...' : 'Save Record'}
        </button>
      </ModalFooter>
    </form>
  </Modal>
);

export default AccountPaymentModal;
